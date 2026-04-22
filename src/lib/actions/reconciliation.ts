"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function getUnreconciledTransactions(bankAccountId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("bank_transactions")
    .select("*")
    .eq("bank_account_id", bankAccountId)
    .eq("reconciled", false)
    .order("date", { ascending: false })
  if (error) return { error: error.message, data: null }
  return { data, error: null }
}

export async function getUnreconciledDocuments() {
  const supabase = await createClient()

  // Get unpaid purchase invoices
  const { data: purchases } = await supabase
    .from("purchase_invoices")
    .select("id, number, supplier_invoice_number, total, amount_paid, issue_date, supplier:suppliers(name)")
    .neq("status", "paid")
    .neq("status", "cancelled")
    .order("issue_date", { ascending: false })

  // Get approved but unfulfilled requisitions
  const { data: requisitions } = await supabase
    .from("internal_requisitions")
    .select("id, number, reason, total_estimated, status, created_at, requested_by_name")
    .eq("status", "approved")
    .order("created_at", { ascending: false })

  // Get unpaid sales invoices
  const { data: invoices } = await supabase
    .from("invoices")
    .select("id, number, total, amount_paid, issue_date, customer:customers(name)")
    .in("status", ["sent", "partially_paid", "overdue"])
    .order("issue_date", { ascending: false })

  return {
    purchases: purchases || [],
    requisitions: requisitions || [],
    invoices: invoices || [],
    error: null,
  }
}

export async function reconcileTransaction(transactionId: string, docType: string, docId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Não autenticado" }

  // Update transaction as reconciled
  const { error } = await supabase.from("bank_transactions").update({
    reconciled: true,
    reconciled_with_type: docType,
    reconciled_with_id: docId,
    reconciled_at: new Date().toISOString(),
    reconciled_by: user.id,
    ...(docType === "purchase_invoice" ? { purchase_invoice_id: docId } : {}),
    ...(docType === "requisition" ? { requisition_id: docId } : {}),
    ...(docType === "invoice" ? { invoice_id: docId } : {}),
  }).eq("id", transactionId)

  if (error) return { error: error.message }

  // If purchase invoice, update amount_paid
  if (docType === "purchase_invoice") {
    const { data: tx } = await supabase.from("bank_transactions").select("amount").eq("id", transactionId).single()
    if (tx) {
      const { data: purchase } = await supabase.from("purchase_invoices").select("amount_paid, total").eq("id", docId).single()
      if (purchase) {
        const newPaid = (purchase.amount_paid || 0) + tx.amount
        await supabase.from("purchase_invoices").update({
          amount_paid: newPaid,
          status: newPaid >= purchase.total ? "paid" : "partially_paid",
        }).eq("id", docId)
      }
    }
  }

  // If sales invoice, update amount_paid
  if (docType === "invoice") {
    const { data: tx } = await supabase.from("bank_transactions").select("amount").eq("id", transactionId).single()
    if (tx) {
      const { data: inv } = await supabase.from("invoices").select("amount_paid, total").eq("id", docId).single()
      if (inv) {
        const newPaid = (inv.amount_paid || 0) + tx.amount
        await supabase.from("invoices").update({
          amount_paid: newPaid,
          status: newPaid >= inv.total ? "paid" : "partially_paid",
        }).eq("id", docId)
      }
    }
  }

  revalidatePath("/facturacao/contas-bancarias")
  return { error: null }
}

export async function autoReconcile(bankAccountId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Não autenticado", count: 0 }

  // Get unreconciled transactions
  const { data: transactions } = await supabase
    .from("bank_transactions")
    .select("*")
    .eq("bank_account_id", bankAccountId)
    .eq("reconciled", false)

  if (!transactions || transactions.length === 0) return { error: null, count: 0 }

  // Get all pending purchase invoices
  const { data: purchases } = await supabase
    .from("purchase_invoices")
    .select("id, number, supplier_invoice_number, total, amount_paid, supplier:suppliers(name)")
    .neq("status", "paid")
    .neq("status", "cancelled")

  // Get all pending sales invoices
  const { data: invoices } = await supabase
    .from("invoices")
    .select("id, number, total, amount_paid, customer:customers(name)")
    .in("status", ["sent", "partially_paid", "overdue"])

  let reconciled = 0

  for (const tx of transactions) {
    // Try to match by amount with purchase invoices (debit transactions)
    if (tx.type === "debit" && purchases) {
      const match = purchases.find((p) => {
        const remaining = p.total - (p.amount_paid || 0)
        return Math.abs(remaining - tx.amount) < 1 // tolerance of 1 Kz
      })
      if (match) {
        await supabase.from("bank_transactions").update({
          reconciled: true, reconciled_with_type: "purchase_invoice", reconciled_with_id: match.id,
          purchase_invoice_id: match.id, reconciled_at: new Date().toISOString(), reconciled_by: user.id,
        }).eq("id", tx.id)

        const newPaid = (match.amount_paid || 0) + tx.amount
        await supabase.from("purchase_invoices").update({
          amount_paid: newPaid, status: newPaid >= match.total ? "paid" : "partially_paid",
        }).eq("id", match.id)

        reconciled++
        continue
      }
    }

    // Try to match by amount with sales invoices (credit transactions)
    if (tx.type === "credit" && invoices) {
      const match = invoices.find((inv) => {
        const remaining = inv.total - (inv.amount_paid || 0)
        return Math.abs(remaining - tx.amount) < 1
      })
      if (match) {
        await supabase.from("bank_transactions").update({
          reconciled: true, reconciled_with_type: "invoice", reconciled_with_id: match.id,
          invoice_id: match.id, reconciled_at: new Date().toISOString(), reconciled_by: user.id,
        }).eq("id", tx.id)

        const newPaid = (match.amount_paid || 0) + tx.amount
        await supabase.from("invoices").update({
          amount_paid: newPaid, status: newPaid >= match.total ? "paid" : "partially_paid",
        }).eq("id", match.id)

        reconciled++
        continue
      }
    }
  }

  revalidatePath("/facturacao/contas-bancarias")
  return { error: null, count: reconciled }
}
