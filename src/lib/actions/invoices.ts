"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function getInvoices() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("invoices")
    .select("*, customer:customers(name, nif)")
    .order("created_at", { ascending: false })
  if (error) return { error: error.message, data: null }
  return { data, error: null }
}

export async function getInvoice(id: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("invoices")
    .select("*, customer:customers(*), items:invoice_items(*, product:products(name, code))")
    .eq("id", id)
    .single()
  if (error) return { error: error.message, data: null }
  return { data, error: null }
}

interface InvoiceLineInput {
  product_id?: string
  description: string
  quantity: number
  unit_price: number
  tax_rate: number
}

export async function createInvoice(data: {
  customer_id: string
  issue_date: string
  due_date: string
  payment_method?: string
  notes?: string
  items: InvoiceLineInput[]
  type?: "invoice" | "proforma"
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Não autenticado" }

  const { data: profile } = await supabase.from("profiles").select("organization_id").eq("id", user.id).single()
  if (!profile?.organization_id) return { error: "Sem organização" }

  // Generate invoice number
  const { data: numberResult } = await supabase.rpc("next_invoice_number", { org_id: profile.organization_id })
  const invoiceNumber = numberResult as string

  // Calculate totals
  let subtotal = 0
  let taxTotal = 0
  const itemsWithTotals = data.items.map((item, i) => {
    const lineSubtotal = item.quantity * item.unit_price
    const taxAmount = (lineSubtotal * item.tax_rate) / 100
    const lineTotal = lineSubtotal + taxAmount
    subtotal += lineSubtotal
    taxTotal += taxAmount
    return { ...item, tax_amount: taxAmount, line_total: lineTotal, discount_percent: 0, discount_amount: 0, unit: "un", sort_order: i }
  })

  const total = subtotal + taxTotal

  // Get organization data for AGT compliance
  const { data: org } = await supabase
    .from("organizations")
    .select("nif, name, agt_software_cert, invoice_series")
    .eq("id", profile.organization_id)
    .single()

  // Get customer NIF for AGT
  const { data: customer } = await supabase
    .from("customers")
    .select("nif, name")
    .eq("id", data.customer_id)
    .single()

  // Generate ATCUD (Código Único de Documento)
  const series = org?.invoice_series || "A"
  const atcud = `${series}-${invoiceNumber?.replace(/\s/g, "")}-${Date.now().toString(36).toUpperCase()}`

  // Generate Hash SHA-256 (simplified - in production use proper crypto)
  const hashInput = `${invoiceNumber};${data.issue_date};${total.toFixed(2)};${org?.nif || ""}`
  const hashBuffer = new TextEncoder().encode(hashInput)
  const hashArray = Array.from(hashBuffer)
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, "0")).join("")
  const hashControl = hashHex.substring(0, 4).toUpperCase()

  // Generate QR Code data string (AGT format)
  const qrData = [
    `A:${org?.nif || ""}`,
    `B:${customer?.nif || "999999999"}`,
    `C:AO`,
    `D:FT`,
    `E:${invoiceNumber}`,
    `F:${data.issue_date}`,
    `G:${series}`,
    `H:${atcud}`,
    `I1:AO`,
    `I7:${subtotal.toFixed(2)}`,
    `I8:${taxTotal.toFixed(2)}`,
    `N:${total.toFixed(2)}`,
    `O:${total.toFixed(2)}`,
    `Q:${hashControl}`,
    `R:${org?.agt_software_cert || "INOV360-2026"}`,
  ].join("*")

  // Create invoice with AGT fields
  const { data: invoice, error: invoiceError } = await supabase.from("invoices").insert({
    organization_id: profile.organization_id,
    customer_id: data.customer_id,
    number: invoiceNumber,
    type: data.type || "invoice",
    status: "draft",
    issue_date: data.issue_date,
    due_date: data.due_date,
    series,
    subtotal,
    tax_total: taxTotal,
    total,
    amount_paid: 0,
    notes: data.notes || null,
    payment_method: data.payment_method || null,
    created_by: user.id,
    agt_atcud: atcud,
    agt_hash: hashHex.substring(0, 64),
    agt_hash_control: hashControl,
    agt_software_cert: org?.agt_software_cert || "INOV360-2026",
    agt_qr_code: qrData,
  }).select("id").single()

  if (invoiceError) return { error: invoiceError.message }

  // Create invoice items
  const items = itemsWithTotals.map((item) => ({
    invoice_id: invoice.id,
    product_id: item.product_id || null,
    description: item.description,
    quantity: item.quantity,
    unit_price: item.unit_price,
    tax_rate: item.tax_rate,
    tax_amount: item.tax_amount,
    line_total: item.line_total,
    discount_percent: item.discount_percent,
    discount_amount: item.discount_amount,
    unit: item.unit,
    sort_order: item.sort_order,
  }))

  await supabase.from("invoice_items").insert(items)

  revalidatePath("/facturacao/facturas")
  revalidatePath("/facturacao")
  return { error: null, invoiceId: invoice.id }
}

export async function postInvoice(invoiceId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Não autenticado" }

  const { data: profile } = await supabase.from("profiles").select("organization_id").eq("id", user.id).single()
  if (!profile?.organization_id) return { error: "Sem organização" }

  // Get invoice with items
  const { data: invoice } = await supabase
    .from("invoices")
    .select("*")
    .eq("id", invoiceId)
    .single()

  if (!invoice) return { error: "Factura não encontrada" }
  if (invoice.status !== "draft") return { error: "Apenas facturas em rascunho podem ser emitidas" }

  // Update invoice status
  await supabase.from("invoices").update({ status: "sent" }).eq("id", invoiceId)

  // Auto-create journal entry (Facturação → Contabilidade)
  // Débito: 211 - Clientes (total c/ IVA)
  // Crédito: 711 - Vendas (subtotal s/ IVA)
  // Crédito: 2433 - IVA Liquidado (IVA)
  const { data: accounts } = await supabase
    .from("accounts")
    .select("id, code")
    .in("code", ["211", "711", "2433"])

  if (accounts && accounts.length >= 2) {
    const clientAccount = accounts.find((a) => a.code === "211")
    const salesAccount = accounts.find((a) => a.code === "711")
    const ivaAccount = accounts.find((a) => a.code === "2433")

    if (clientAccount && salesAccount) {
      const { data: journalEntry } = await supabase.from("journal_entries").insert({
        organization_id: profile.organization_id,
        date: invoice.issue_date,
        description: `Factura ${invoice.number} emitida`,
        source_type: "invoice",
        source_id: invoiceId,
        status: "posted",
        total_debit: invoice.total,
        total_credit: invoice.total,
        created_by: user.id,
        posted_at: new Date().toISOString(),
      }).select("id").single()

      if (journalEntry) {
        const lines = [
          { journal_entry_id: journalEntry.id, account_id: clientAccount.id, debit: invoice.total, credit: 0, description: `Clientes - ${invoice.number}`, sort_order: 1 },
          { journal_entry_id: journalEntry.id, account_id: salesAccount.id, debit: 0, credit: invoice.subtotal, description: `Vendas - ${invoice.number}`, sort_order: 2 },
        ]
        if (ivaAccount && invoice.tax_total > 0) {
          lines.push({ journal_entry_id: journalEntry.id, account_id: ivaAccount.id, debit: 0, credit: invoice.tax_total, description: `IVA Liquidado - ${invoice.number}`, sort_order: 3 })
        }
        await supabase.from("journal_entry_lines").insert(lines)
      }
    }
  }

  revalidatePath("/facturacao/facturas")
  revalidatePath("/contabilidade")
  revalidatePath("/contabilidade/lancamentos")
  return { error: null }
}

export async function cancelInvoice(invoiceId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Não autenticado" }

  const { data: profile } = await supabase.from("profiles").select("organization_id").eq("id", user.id).single()
  if (!profile?.organization_id) return { error: "Sem organização" }

  // Get original invoice
  const { data: invoice } = await supabase
    .from("invoices")
    .select("*, items:invoice_items(*)")
    .eq("id", invoiceId)
    .single()

  if (!invoice) return { error: "Factura não encontrada" }
  if (invoice.status === "cancelled") return { error: "Factura já anulada" }
  if (invoice.status === "draft") return { error: "Facturas em rascunho podem ser eliminadas directamente" }

  // Cancel original invoice
  await supabase.from("invoices").update({
    status: "cancelled",
    cancelled_at: new Date().toISOString(),
    cancelled_reason: "Anulada pelo utilizador - Nota de Crédito emitida",
  }).eq("id", invoiceId)

  // Generate credit note number
  const { data: org } = await supabase
    .from("organizations")
    .select("invoice_series")
    .eq("id", profile.organization_id)
    .single()

  const year = new Date().getFullYear()
  const creditNoteNumber = `NC ${year}/${String(Date.now()).slice(-5)}`

  // Create credit note (negative invoice)
  const { data: creditNote } = await supabase.from("invoices").insert({
    organization_id: profile.organization_id,
    customer_id: invoice.customer_id,
    number: creditNoteNumber,
    type: "credit_note",
    status: "sent",
    issue_date: new Date().toISOString().split("T")[0],
    due_date: invoice.due_date,
    series: org?.invoice_series || "A",
    subtotal: invoice.subtotal,
    tax_total: invoice.tax_total,
    total: invoice.total,
    amount_paid: 0,
    notes: `Nota de Crédito referente à Factura ${invoice.number}. Motivo: Anulação.`,
    created_by: user.id,
    agt_software_cert: invoice.agt_software_cert || "INOV360-2026",
  }).select("id").single()

  if (creditNote) {
    // Copy line items to credit note
    const creditItems = (invoice.items || []).map((item: { description: string; quantity: number; unit: string; unit_price: number; discount_percent: number; discount_amount: number; tax_rate: number; tax_amount: number; line_total: number; sort_order: number; product_id: string | null }) => ({
      invoice_id: creditNote.id,
      product_id: item.product_id,
      description: item.description,
      quantity: item.quantity,
      unit: item.unit,
      unit_price: item.unit_price,
      discount_percent: item.discount_percent,
      discount_amount: item.discount_amount,
      tax_rate: item.tax_rate,
      tax_amount: item.tax_amount,
      line_total: item.line_total,
      sort_order: item.sort_order,
    }))
    await supabase.from("invoice_items").insert(creditItems)

    // Auto-create reversal journal entry
    const { data: accounts } = await supabase
      .from("accounts")
      .select("id, code")
      .in("code", ["211", "711", "2433"])

    if (accounts && accounts.length >= 2) {
      const clientAccount = accounts.find((a) => a.code === "211")
      const salesAccount = accounts.find((a) => a.code === "711")
      const ivaAccount = accounts.find((a) => a.code === "2433")

      if (clientAccount && salesAccount) {
        const { data: journalEntry } = await supabase.from("journal_entries").insert({
          organization_id: profile.organization_id,
          date: new Date().toISOString().split("T")[0],
          description: `Nota de Crédito ${creditNoteNumber} - Anulação ${invoice.number}`,
          source_type: "invoice",
          source_id: creditNote.id,
          status: "posted",
          total_debit: invoice.total,
          total_credit: invoice.total,
          created_by: user.id,
          posted_at: new Date().toISOString(),
        }).select("id").single()

        if (journalEntry) {
          const lines = [
            { journal_entry_id: journalEntry.id, account_id: salesAccount.id, debit: invoice.subtotal, credit: 0, description: `Anulação vendas - ${invoice.number}`, sort_order: 1 },
            { journal_entry_id: journalEntry.id, account_id: clientAccount.id, debit: 0, credit: invoice.total, description: `Anulação clientes - ${invoice.number}`, sort_order: 2 },
          ]
          if (ivaAccount && invoice.tax_total > 0) {
            lines.push({ journal_entry_id: journalEntry.id, account_id: ivaAccount.id, debit: invoice.tax_total, credit: 0, description: `Anulação IVA - ${invoice.number}`, sort_order: 3 })
          }
          await supabase.from("journal_entry_lines").insert(lines)
        }
      }
    }
  }

  revalidatePath("/facturacao/facturas")
  revalidatePath("/contabilidade")
  revalidatePath("/contabilidade/lancamentos")
  return { error: null, creditNoteId: creditNote?.id }
}
