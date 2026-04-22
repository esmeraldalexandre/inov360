"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function getPayments() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("payments")
    .select("*, invoice:invoices(number, total, customer:customers(name)), bank_account:bank_accounts(bank_name, account_number)")
    .order("payment_date", { ascending: false })
  if (error) return { error: error.message, data: null }
  return { data, error: null }
}

export async function createPayment(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Não autenticado" }

  const { data: profile } = await supabase.from("profiles").select("organization_id").eq("id", user.id).single()
  if (!profile?.organization_id) return { error: "Sem organização" }

  const invoiceId = formData.get("invoice_id") as string
  const bankAccountId = formData.get("bank_account_id") as string
  const amount = parseFloat(formData.get("amount") as string) || 0
  const paymentMethod = formData.get("payment_method") as string

  // 1. Create payment record
  const { data: payment, error: paymentError } = await supabase.from("payments").insert({
    organization_id: profile.organization_id,
    invoice_id: invoiceId || null,
    bank_account_id: bankAccountId || null,
    amount,
    payment_date: formData.get("payment_date") as string || new Date().toISOString().split("T")[0],
    payment_method: paymentMethod,
    reference: formData.get("reference") as string || null,
    notes: formData.get("notes") as string || null,
    type: "received",
    created_by: user.id,
  }).select("id").single()

  if (paymentError) return { error: paymentError.message }

  // 2. Update invoice amount_paid and status
  if (invoiceId) {
    const { data: invoice } = await supabase
      .from("invoices")
      .select("total, amount_paid")
      .eq("id", invoiceId)
      .single()

    if (invoice) {
      const newAmountPaid = (invoice.amount_paid || 0) + amount
      const newStatus = newAmountPaid >= invoice.total ? "paid" : "partially_paid"

      await supabase.from("invoices").update({
        amount_paid: newAmountPaid,
        status: newStatus,
      }).eq("id", invoiceId)
    }
  }

  // 3. Create bank transaction
  if (bankAccountId) {
    await supabase.from("bank_transactions").insert({
      organization_id: profile.organization_id,
      bank_account_id: bankAccountId,
      type: "credit",
      amount,
      date: formData.get("payment_date") as string || new Date().toISOString().split("T")[0],
      description: `Pagamento recebido - ${formData.get("reference") || ""}`.trim(),
      reference: formData.get("reference") as string || null,
      category: "Recebimento de Cliente",
      invoice_id: invoiceId || null,
      payment_id: payment.id,
      reconciled: true,
    })

    // Update bank balance
    const { data: bank } = await supabase
      .from("bank_accounts")
      .select("current_balance")
      .eq("id", bankAccountId)
      .single()

    if (bank) {
      await supabase.from("bank_accounts").update({
        current_balance: (bank.current_balance || 0) + amount,
      }).eq("id", bankAccountId)
    }
  }

  // 4. Auto-create journal entry (Facturação → Contabilidade)
  // Débito: 12 - Depósitos à Ordem | Crédito: 211 - Clientes
  const { data: accounts } = await supabase
    .from("accounts")
    .select("id, code")
    .in("code", ["121", "211"])

  if (accounts && accounts.length === 2) {
    const bankAccount = accounts.find((a) => a.code === "121")
    const clientAccount = accounts.find((a) => a.code === "211")

    if (bankAccount && clientAccount) {
      const { data: journalEntry } = await supabase.from("journal_entries").insert({
        organization_id: profile.organization_id,
        date: formData.get("payment_date") as string || new Date().toISOString().split("T")[0],
        description: `Pagamento recebido - ${formData.get("reference") || invoiceId || ""}`.trim(),
        source_type: "payment",
        source_id: payment.id,
        status: "posted",
        total_debit: amount,
        total_credit: amount,
        created_by: user.id,
        posted_at: new Date().toISOString(),
      }).select("id").single()

      if (journalEntry) {
        await supabase.from("journal_entry_lines").insert([
          { journal_entry_id: journalEntry.id, account_id: bankAccount.id, debit: amount, credit: 0, description: "Depósitos à Ordem", sort_order: 1 },
          { journal_entry_id: journalEntry.id, account_id: clientAccount.id, debit: 0, credit: amount, description: "Clientes c/c", sort_order: 2 },
        ])
      }
    }
  }

  revalidatePath("/facturacao/pagamentos")
  revalidatePath("/facturacao/facturas")
  revalidatePath("/contabilidade")
  revalidatePath("/contabilidade/lancamentos")
  return { error: null }
}
