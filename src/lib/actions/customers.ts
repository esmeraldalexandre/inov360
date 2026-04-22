"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function getCustomers() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("customers")
    .select("*")
    .order("name")
  if (error) return { error: error.message, data: null }
  return { data, error: null }
}

export async function createCustomer(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Não autenticado" }

  const { data: profile } = await supabase.from("profiles").select("organization_id").eq("id", user.id).single()
  if (!profile?.organization_id) return { error: "Sem organização" }

  const { error } = await supabase.from("customers").insert({
    organization_id: profile.organization_id,
    type: formData.get("type") as string || "company",
    name: formData.get("name") as string,
    nif: formData.get("nif") as string || null,
    email: formData.get("email") as string || null,
    phone: formData.get("phone") as string || null,
    address_line1: formData.get("address") as string || null,
    city: formData.get("city") as string || "Luanda",
    province: formData.get("province") as string || "Luanda",
    payment_terms: parseInt(formData.get("payment_terms") as string) || 30,
  })

  if (error) return { error: error.message }
  revalidatePath("/facturacao/clientes")
  return { error: null }
}

export async function deleteCustomer(id: string) {
  const supabase = await createClient()
  const { error } = await supabase.from("customers").delete().eq("id", id)
  if (error) return { error: error.message }
  revalidatePath("/facturacao/clientes")
  return { error: null }
}
