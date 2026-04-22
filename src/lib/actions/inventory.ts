"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

async function getAuthContext() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { supabase, user: null, orgId: null }
  const { data: profile } = await supabase.from("profiles").select("organization_id").eq("id", user.id).single()
  let orgId = profile?.organization_id
  if (!orgId) {
    const { data: orgs } = await supabase.from("organizations").select("id").limit(1)
    if (orgs && orgs.length > 0) {
      orgId = orgs[0].id
      await supabase.from("profiles").update({ organization_id: orgId }).eq("id", user.id)
    }
  }
  return { supabase, user, orgId }
}

export async function getMovements() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("inventory_movements")
    .select("*, product:products(name, code, stock_quantity, unit)")
    .order("date", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(500)
  if (error) return { error: error.message, data: null }
  return { data, error: null }
}

export async function createMovement(data: {
  product_id: string
  type: "entry" | "exit" | "adjustment"
  quantity: number
  unit_cost?: number
  description?: string
  date?: string
}) {
  const { supabase, user, orgId } = await getAuthContext()
  if (!user || !orgId) return { error: "Não autenticado" }

  const { data: product } = await supabase
    .from("products")
    .select("stock_quantity, name")
    .eq("id", data.product_id)
    .single()
  if (!product) return { error: "Artigo não encontrado" }

  const currentStock = product.stock_quantity || 0
  let newStock = currentStock
  if (data.type === "entry") newStock = currentStock + data.quantity
  else if (data.type === "exit") newStock = currentStock - data.quantity
  else if (data.type === "adjustment") newStock = data.quantity

  if (newStock < 0) return { error: "Stock insuficiente. Actual: " + currentStock }

  const { error: moveError } = await supabase.from("inventory_movements").insert({
    organization_id: orgId,
    product_id: data.product_id,
    type: data.type,
    quantity: data.type === "adjustment" ? Math.abs(newStock - currentStock) : data.quantity,
    unit_cost: data.unit_cost || 0,
    reference_type: "manual",
    description: data.description || null,
    date: data.date || new Date().toISOString().split("T")[0],
    created_by: user.id,
  })
  if (moveError) return { error: moveError.message }

  await supabase.from("products").update({ stock_quantity: newStock }).eq("id", data.product_id)

  revalidatePath("/inventario/movimentos")
  revalidatePath("/inventario/stock")
  revalidatePath("/inventario/artigos")
  return { error: null, newStock }
}

export async function getStockCounts() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("stock_counts")
    .select("*")
    .order("count_date", { ascending: false })
  if (error) return { error: error.message, data: null }
  return { data, error: null }
}

export async function createStockCount() {
  const { supabase, user, orgId } = await getAuthContext()
  if (!user || !orgId) return { error: "Não autenticado" }

  const { data: products } = await supabase
    .from("products")
    .select("id, name, code, stock_quantity, unit")
    .eq("is_active", true)
    .eq("type", "product")
    .order("name")

  if (!products || products.length === 0) return { error: "Não há artigos para inventariar" }

  const year = new Date().getFullYear()
  const { count } = await supabase.from("stock_counts").select("id", { count: "exact", head: true })
  const number = `INV ${year}/${String((count || 0) + 1).padStart(5, "0")}`

  const { data: stockCount, error: countError } = await supabase.from("stock_counts").insert({
    organization_id: orgId,
    number,
    count_date: new Date().toISOString().split("T")[0],
    status: "draft",
    created_by: user.id,
  }).select("id").single()

  if (countError || !stockCount) return { error: countError?.message || "Erro ao criar inventário" }

  const items = products.map(p => ({
    stock_count_id: stockCount.id,
    product_id: p.id,
    system_quantity: p.stock_quantity || 0,
    physical_quantity: 0,
  }))
  await supabase.from("stock_count_items").insert(items)

  revalidatePath("/inventario/movimentos")
  return { error: null, id: stockCount.id, number }
}

export async function getStockCountItems(stockCountId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("stock_count_items")
    .select("*, product:products(name, code, unit)")
    .eq("stock_count_id", stockCountId)
    .order("id")
  if (error) return { error: error.message, data: null }
  return { data, error: null }
}

export async function updatePhysicalCount(itemId: string, physicalQty: number) {
  const { supabase, user } = await getAuthContext()
  if (!user) return { error: "Não autenticado" }
  const { error } = await supabase.from("stock_count_items").update({
    physical_quantity: physicalQty,
  }).eq("id", itemId)
  if (error) return { error: error.message }
  return { error: null }
}

export async function finalizeStockCount(stockCountId: string) {
  const { supabase, user, orgId } = await getAuthContext()
  if (!user || !orgId) return { error: "Não autenticado" }

  const { data: items } = await supabase
    .from("stock_count_items")
    .select("product_id, system_quantity, physical_quantity, difference")
    .eq("stock_count_id", stockCountId)

  if (!items) return { error: "Sem itens" }

  for (const item of items) {
    if (item.difference !== 0) {
      await supabase.from("inventory_movements").insert({
        organization_id: orgId,
        product_id: item.product_id,
        type: "adjustment",
        quantity: Math.abs(item.difference),
        reference_type: "adjustment",
        reference_id: stockCountId,
        description: `Ajuste de inventário (${item.difference > 0 ? "+" : ""}${item.difference})`,
        date: new Date().toISOString().split("T")[0],
        created_by: user.id,
      })
      await supabase.from("products").update({ stock_quantity: item.physical_quantity }).eq("id", item.product_id)
    }
  }

  await supabase.from("stock_counts").update({ status: "completed" }).eq("id", stockCountId)

  revalidatePath("/inventario/movimentos")
  revalidatePath("/inventario/stock")
  return { error: null }
}
