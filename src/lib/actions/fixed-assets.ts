"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function getFixedAssets() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("fixed_assets")
    .select("*")
    .order("acquisition_date", { ascending: false })
  if (error) return { error: error.message, data: null }
  return { data, error: null }
}

export async function createFixedAsset(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Não autenticado" }

  const { data: profile } = await supabase.from("profiles").select("organization_id").eq("id", user.id).single()
  if (!profile?.organization_id) return { error: "Sem organização" }

  const acquisitionValue = parseFloat(formData.get("acquisition_value") as string) || 0
  const residualValue = parseFloat(formData.get("residual_value") as string) || 0
  const usefulLifeYears = parseInt(formData.get("useful_life_years") as string) || 1
  const depreciationRate = parseFloat(formData.get("depreciation_rate") as string) || (100 / usefulLifeYears)

  const { error } = await supabase.from("fixed_assets").insert({
    organization_id: profile.organization_id,
    code: formData.get("code") as string || null,
    name: formData.get("name") as string,
    description: formData.get("description") as string || null,
    category: formData.get("category") as string,
    acquisition_date: formData.get("acquisition_date") as string,
    acquisition_value: acquisitionValue,
    residual_value: residualValue,
    useful_life_years: usefulLifeYears,
    depreciation_rate: depreciationRate,
    depreciation_method: formData.get("depreciation_method") as string || "linear",
    net_book_value: acquisitionValue - residualValue,
    location: formData.get("location") as string || null,
    supplier: formData.get("supplier") as string || null,
    invoice_reference: formData.get("invoice_reference") as string || null,
    status: "active",
  })

  if (error) return { error: error.message }
  revalidatePath("/contabilidade/imobilizados")
  return { error: null }
}

export async function runDepreciation(month: number, year: number) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Não autenticado" }

  const { data: profile } = await supabase.from("profiles").select("organization_id").eq("id", user.id).single()
  if (!profile?.organization_id) return { error: "Sem organização" }

  // Get active assets
  const { data: assets } = await supabase
    .from("fixed_assets")
    .select("*")
    .eq("status", "active")

  if (!assets || assets.length === 0) return { error: null, count: 0 }

  let processedCount = 0

  for (const asset of assets) {
    // Check if already depreciated for this period
    const { data: existing } = await supabase
      .from("depreciation_entries")
      .select("id")
      .eq("fixed_asset_id", asset.id)
      .eq("period_month", month)
      .eq("period_year", year)
      .limit(1)

    if (existing && existing.length > 0) continue

    // Calculate monthly depreciation (linear method)
    const depreciableAmount = asset.acquisition_value - asset.residual_value
    const monthlyDepreciation = depreciableAmount / (asset.useful_life_years * 12)
    const newAccumulated = (asset.accumulated_depreciation || 0) + monthlyDepreciation
    const newNetBookValue = asset.acquisition_value - newAccumulated

    // Don't depreciate below residual value
    if (newNetBookValue < asset.residual_value) continue

    // Create depreciation entry
    await supabase.from("depreciation_entries").insert({
      organization_id: profile.organization_id,
      fixed_asset_id: asset.id,
      period_month: month,
      period_year: year,
      depreciation_amount: monthlyDepreciation,
      accumulated_total: newAccumulated,
      net_book_value: newNetBookValue,
    })

    // Update asset
    const newStatus = newNetBookValue <= asset.residual_value ? "fully_depreciated" : "active"
    await supabase.from("fixed_assets").update({
      accumulated_depreciation: newAccumulated,
      net_book_value: newNetBookValue,
      status: newStatus,
    }).eq("id", asset.id)

    // Auto-create journal entry
    const { data: journalEntry } = await supabase.from("journal_entries").insert({
      organization_id: profile.organization_id,
      date: `${year}-${String(month).padStart(2, "0")}-28`,
      description: `Amortização ${String(month).padStart(2, "0")}/${year} - ${asset.name}`,
      source_type: "manual",
      status: "posted",
      total_debit: monthlyDepreciation,
      total_credit: monthlyDepreciation,
      created_by: user.id,
      posted_at: new Date().toISOString(),
    }).select("id").single()

    if (journalEntry) {
      // Get depreciation accounts (64 - Amortizações, 48 - Amort. Acumuladas)
      const { data: accounts } = await supabase
        .from("accounts")
        .select("id, code")
        .in("code", ["64", "48"])

      const expenseAccount = accounts?.find((a) => a.code === "64")
      const accumAccount = accounts?.find((a) => a.code === "48")

      if (expenseAccount && accumAccount) {
        await supabase.from("journal_entry_lines").insert([
          { journal_entry_id: journalEntry.id, account_id: expenseAccount.id, debit: monthlyDepreciation, credit: 0, description: `Amortização - ${asset.name}`, sort_order: 1 },
          { journal_entry_id: journalEntry.id, account_id: accumAccount.id, debit: 0, credit: monthlyDepreciation, description: `Amort. Acumulada - ${asset.name}`, sort_order: 2 },
        ])
      }
    }

    processedCount++
  }

  revalidatePath("/contabilidade/imobilizados")
  revalidatePath("/contabilidade/lancamentos")
  return { error: null, count: processedCount }
}
