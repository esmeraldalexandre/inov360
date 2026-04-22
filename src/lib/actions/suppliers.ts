"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function getSuppliers() {
  const supabase = await createClient()
  const { data, error } = await supabase.from("suppliers").select("*").order("name")
  if (error) return { error: error.message, data: null }
  return { data, error: null }
}

export async function createSupplier(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Não autenticado" }
  const { data: profile } = await supabase.from("profiles").select("organization_id").eq("id", user.id).single()
  if (!profile?.organization_id) return { error: "Sem organização" }

  const { error } = await supabase.from("suppliers").insert({
    organization_id: profile.organization_id,
    type: formData.get("type") as string || "company",
    name: formData.get("name") as string,
    nif: formData.get("nif") as string || null,
    email: formData.get("email") as string || null,
    phone: formData.get("phone") as string || null,
    address_line1: formData.get("address") as string || null,
    city: formData.get("city") as string || "Luanda",
    province: formData.get("province") as string || "Luanda",
    contact_person: formData.get("contact_person") as string || null,
    payment_terms: parseInt(formData.get("payment_terms") as string) || 30,
    bank_name: formData.get("bank_name") as string || null,
    bank_iban: formData.get("bank_iban") as string || null,
  })
  if (error) return { error: error.message }
  revalidatePath("/compras/fornecedores")
  return { error: null }
}

export async function getPurchaseInvoices() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("purchase_invoices")
    .select("*, supplier:suppliers(name, nif)")
    .order("created_at", { ascending: false })
  if (error) return { error: error.message, data: null }
  return { data, error: null }
}

export async function createPurchaseInvoice(invoiceData: {
  supplier_id: string
  supplier_invoice_number?: string
  issue_date: string
  due_date: string
  notes?: string
  items: { product_id?: string; description: string; quantity: number; unit_price: number; tax_rate: number }[]
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Não autenticado" }
  const { data: profile } = await supabase.from("profiles").select("organization_id").eq("id", user.id).single()
  if (!profile?.organization_id) return { error: "Sem organização" }

  let subtotal = 0
  let taxTotal = 0
  const itemsCalc = invoiceData.items.map((item, i) => {
    const lineSub = item.quantity * item.unit_price
    const tax = (lineSub * item.tax_rate) / 100
    subtotal += lineSub
    taxTotal += tax
    return { ...item, tax_amount: tax, line_total: lineSub + tax, sort_order: i }
  })

  // Generate purchase number
  const { data: org } = await supabase
    .from("organizations")
    .select("purchase_prefix, purchase_next_number")
    .eq("id", profile.organization_id)
    .single()

  const prefix = org?.purchase_prefix || "FC"
  const nextNum = org?.purchase_next_number || 1
  const year = new Date().getFullYear()
  const number = `${prefix} ${year}/${String(nextNum).padStart(5, "0")}`

  await supabase.from("organizations").update({ purchase_next_number: nextNum + 1 }).eq("id", profile.organization_id)

  const { data: invoice, error } = await supabase.from("purchase_invoices").insert({
    organization_id: profile.organization_id,
    supplier_id: invoiceData.supplier_id,
    number,
    supplier_invoice_number: invoiceData.supplier_invoice_number || null,
    status: "received",
    issue_date: invoiceData.issue_date,
    due_date: invoiceData.due_date,
    subtotal, tax_total: taxTotal, total: subtotal + taxTotal,
    notes: invoiceData.notes || null,
    created_by: user.id,
  }).select("id").single()

  if (error) return { error: error.message }

  const items = itemsCalc.map((item) => ({
    purchase_invoice_id: invoice.id,
    product_id: item.product_id || null,
    description: item.description,
    quantity: item.quantity,
    unit_price: item.unit_price,
    tax_rate: item.tax_rate,
    tax_amount: item.tax_amount,
    line_total: item.line_total,
    sort_order: item.sort_order,
  }))
  await supabase.from("purchase_invoice_items").insert(items)

  // Update product stock for each item with product_id
  for (const item of itemsCalc) {
    if (item.product_id) {
      const { data: prod } = await supabase.from("products").select("stock_quantity").eq("id", item.product_id).single()
      if (prod) {
        await supabase.from("products").update({ stock_quantity: (prod.stock_quantity || 0) + item.quantity }).eq("id", item.product_id)
      }
      await supabase.from("inventory_movements").insert({
        organization_id: profile.organization_id,
        product_id: item.product_id,
        type: "entry",
        quantity: item.quantity,
        unit_cost: item.unit_price,
        reference_type: "purchase",
        reference_id: invoice.id,
        description: `Compra ${number}`,
        date: invoiceData.issue_date,
        created_by: user.id,
      })
    }
  }

  revalidatePath("/compras")
  return { error: null }
}
