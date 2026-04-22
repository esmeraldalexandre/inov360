"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

async function getUserOrgId() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { supabase, user: null, orgId: null, userName: null, error: "Não autenticado" }

  const { data: profile } = await supabase.from("profiles").select("organization_id, full_name").eq("id", user.id).single()

  // If no org, try to find or create one
  let orgId = profile?.organization_id
  if (!orgId) {
    const { data: orgs } = await supabase.from("organizations").select("id").limit(1)
    if (orgs && orgs.length > 0) {
      orgId = orgs[0].id
      await supabase.from("profiles").update({ organization_id: orgId }).eq("id", user.id)
    } else {
      const { data: newOrg } = await supabase.from("organizations").insert({ name: "INOV Holding" }).select("id").single()
      if (newOrg) {
        orgId = newOrg.id
        await supabase.from("profiles").update({ organization_id: orgId }).eq("id", user.id)
      }
    }
  }

  if (!orgId) return { supabase, user, orgId: null, userName: profile?.full_name, error: "Sem organização" }
  return { supabase, user, orgId, userName: profile?.full_name || "Utilizador", error: null }
}

export async function getApprovalRequests(category?: string) {
  const supabase = await createClient()
  let query = supabase.from("approval_requests").select("*").order("created_at", { ascending: false })
  if (category && category !== "all") query = query.eq("category", category)
  const { data, error } = await query
  if (error) return { error: error.message, data: null }
  return { data, error: null }
}

export async function createApprovalRequest(formData: FormData) {
  const { supabase, user, orgId, userName, error: authError } = await getUserOrgId()
  if (authError || !user || !orgId) return { error: authError || "Erro de autenticação" }

  const { error } = await supabase.from("approval_requests").insert({
    organization_id: orgId,
    reference: formData.get("reference") as string || null,
    category: formData.get("category") as string || "payment",
    client_name: formData.get("client_name") as string || null,
    project: formData.get("project") as string || null,
    supplier_name: formData.get("supplier_name") as string || null,
    supplier_nif: formData.get("supplier_nif") as string || null,
    invoice_number: formData.get("invoice_number") as string || null,
    amount: parseFloat(formData.get("amount") as string) || 0,
    currency: formData.get("currency") as string || "AOA",
    description: formData.get("description") as string || null,
    notes: formData.get("notes") as string || null,
    invoice_date: formData.get("invoice_date") as string || null,
    cost_center: formData.get("cost_center") as string || null,
    budget: formData.get("budget") as string || null,
    requested_by: user.id,
    requested_by_name: userName,
    status: "pending",
  })

  if (error) return { error: error.message }
  revalidatePath("/aprovacoes")
  return { error: null }
}

export async function approveRequest(id: string) {
  const { supabase, user, error: authError } = await getUserOrgId()
  if (authError || !user) return { error: authError || "Erro" }

  const { error } = await supabase.from("approval_requests").update({
    status: "approved",
    approved_by: user.id,
    approved_at: new Date().toISOString(),
  }).eq("id", id)

  if (error) return { error: error.message }
  revalidatePath("/aprovacoes")
  return { error: null }
}

export async function rejectRequest(id: string, reason: string) {
  const { supabase, user, error: authError } = await getUserOrgId()
  if (authError || !user) return { error: authError || "Erro" }

  const { error } = await supabase.from("approval_requests").update({
    status: "rejected",
    approved_by: user.id,
    approved_at: new Date().toISOString(),
    rejected_reason: reason,
  }).eq("id", id)

  if (error) return { error: error.message }
  revalidatePath("/aprovacoes")
  return { error: null }
}
