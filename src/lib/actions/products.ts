"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function getProducts() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("name")
  if (error) return { error: error.message, data: null }
  return { data, error: null }
}

export async function createProduct(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Não autenticado" }

  const { data: profile } = await supabase.from("profiles").select("organization_id").eq("id", user.id).single()
  if (!profile?.organization_id) return { error: "Sem organização" }

  const { error } = await supabase.from("products").insert({
    organization_id: profile.organization_id,
    type: formData.get("type") as string || "product",
    code: formData.get("code") as string || null,
    name: formData.get("name") as string,
    description: formData.get("description") as string || null,
    unit: formData.get("unit") as string || "un",
    unit_price: parseFloat(formData.get("unit_price") as string) || 0,
    tax_rate: parseFloat(formData.get("tax_rate") as string) || 14,
    tax_exempt: formData.get("tax_exempt") === "true",
    category: formData.get("category") as string || null,
  })

  if (error) return { error: error.message }
  revalidatePath("/facturacao/produtos")
  return { error: null }
}
