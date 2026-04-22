"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function getJournalEntries() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("journal_entries")
    .select("*, lines:journal_entry_lines(*, account:accounts(code, name))")
    .order("date", { ascending: false })
    .limit(100)
  if (error) return { error: error.message, data: null }
  return { data, error: null }
}

export async function getAccounts() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("accounts")
    .select("*")
    .order("code")
  if (error) return { error: error.message, data: null }
  return { data, error: null }
}

export async function seedChartOfAccounts() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Não autenticado" }

  const { data: profile } = await supabase.from("profiles").select("organization_id").eq("id", user.id).single()
  if (!profile?.organization_id) return { error: "Sem organização" }

  // Check if already seeded
  const { data: existing } = await supabase.from("accounts").select("id").limit(1)
  if (existing && existing.length > 0) return { error: null, message: "Plano de contas já existe" }

  const { PGCA_ACCOUNTS } = await import("@/lib/constants/chart-of-accounts")

  const accounts = PGCA_ACCOUNTS.map((acc) => ({
    organization_id: profile.organization_id,
    code: acc.code,
    name: acc.name,
    type: acc.type,
    parent_code: acc.parent_code,
    is_group: acc.is_group,
  }))

  const { error } = await supabase.from("accounts").insert(accounts)
  if (error) return { error: error.message }

  revalidatePath("/contabilidade/plano-contas")
  return { error: null }
}
