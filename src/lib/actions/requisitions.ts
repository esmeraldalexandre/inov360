"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function getRequisitions() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("internal_requisitions")
    .select("*, items:requisition_items(*)")
    .order("created_at", { ascending: false })
  if (error) return { error: error.message, data: null }
  return { data, error: null }
}

export async function createRequisition(reqData: {
  reason: string
  department: string
  notes?: string
  items: { product_id?: string; description: string; quantity: number; estimated_price: number }[]
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Não autenticado" }

  const { data: profile } = await supabase.from("profiles").select("organization_id, full_name").eq("id", user.id).single()
  let orgId = profile?.organization_id
  if (!orgId) {
    const { data: orgs } = await supabase.from("organizations").select("id").limit(1)
    if (orgs && orgs.length > 0) {
      orgId = orgs[0].id
      await supabase.from("profiles").update({ organization_id: orgId }).eq("id", user.id)
    }
  }
  if (!orgId) return { error: "Sem organização" }

  // Generate sequential number
  const { data: org } = await supabase
    .from("organizations")
    .select("requisition_prefix, requisition_next_number")
    .eq("id", orgId)
    .single()

  const prefix = org?.requisition_prefix || "RI"
  const nextNum = org?.requisition_next_number || 1
  const year = new Date().getFullYear()
  const number = `${prefix} ${year}/${String(nextNum).padStart(5, "0")}`

  await supabase.from("organizations").update({ requisition_next_number: nextNum + 1 }).eq("id", orgId)

  const totalEstimated = reqData.items.reduce((s, i) => s + i.quantity * i.estimated_price, 0)

  const { data: req, error: reqError } = await supabase.from("internal_requisitions").insert({
    organization_id: orgId,
    number,
    reason: reqData.reason,
    department: reqData.department || null,
    notes: reqData.notes || null,
    total_estimated: totalEstimated,
    requested_by: user.id,
    requested_by_name: profile?.full_name || "Utilizador",
    status: "pending",
  }).select("id").single()

  if (reqError) return { error: reqError.message }

  const items = reqData.items.map((item, i) => ({
    requisition_id: req.id,
    product_id: item.product_id || null,
    description: item.description,
    quantity: item.quantity,
    estimated_price: item.estimated_price,
    line_total: item.quantity * item.estimated_price,
    sort_order: i,
  }))
  await supabase.from("requisition_items").insert(items)

  revalidatePath("/compras/requisicoes")
  return { error: null, number }
}

export async function approveRequisition(id: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Não autenticado" }

  const { error } = await supabase.from("internal_requisitions").update({
    status: "approved",
    approved_by: user.id,
    approved_at: new Date().toISOString(),
  }).eq("id", id)

  if (error) return { error: error.message }
  revalidatePath("/compras/requisicoes")
  return { error: null }
}

export async function rejectRequisition(id: string) {
  const supabase = await createClient()
  const { error } = await supabase.from("internal_requisitions").update({ status: "rejected" }).eq("id", id)
  if (error) return { error: error.message }
  revalidatePath("/compras/requisicoes")
  return { error: null }
}
