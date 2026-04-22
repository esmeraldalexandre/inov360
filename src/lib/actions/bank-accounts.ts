"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function getBankAccounts() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("bank_accounts")
    .select("*")
    .order("is_primary", { ascending: false })
    .order("bank_name")
  if (error) return { error: error.message, data: null }
  return { data, error: null }
}

export async function getBankAccount(id: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("bank_accounts")
    .select("*")
    .eq("id", id)
    .single()
  if (error) return { error: error.message, data: null }
  return { data, error: null }
}

export async function getBankTransactions(bankAccountId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("bank_transactions")
    .select("*, invoice:invoices(number, customer:customers(name)), payment:payments(reference)")
    .eq("bank_account_id", bankAccountId)
    .order("date", { ascending: false })
    .limit(10000)
  if (error) return { error: error.message, data: null }
  return { data, error: null }
}

export async function createBankAccount(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Não autenticado" }

  const { data: profile } = await supabase.from("profiles").select("organization_id").eq("id", user.id).single()
  if (!profile?.organization_id) return { error: "Sem organização" }

  const openingBalance = parseFloat(formData.get("opening_balance") as string) || 0

  const { error } = await supabase.from("bank_accounts").insert({
    organization_id: profile.organization_id,
    bank_name: formData.get("bank_name") as string,
    bank_code: formData.get("bank_code") as string || null,
    account_number: formData.get("account_number") as string || null,
    iban: formData.get("iban") as string || null,
    swift: formData.get("swift") as string || null,
    account_type: formData.get("account_type") as string || "corrente",
    opening_balance: openingBalance,
    current_balance: openingBalance,
    is_primary: formData.get("is_primary") === "true",
  })

  if (error) return { error: error.message }
  revalidatePath("/facturacao/contas-bancarias")
  return { error: null }
}

export async function deleteBankAccount(id: string) {
  const supabase = await createClient()
  // Delete transactions first
  await supabase.from("bank_transactions").delete().eq("bank_account_id", id)
  // Delete account
  const { error } = await supabase.from("bank_accounts").delete().eq("id", id)
  if (error) return { error: error.message }
  revalidatePath("/facturacao/contas-bancarias")
  return { error: null }
}

export async function clearDuplicateTransactions(bankAccountId: string) {
  const supabase = await createClient()
  const { data: txs } = await supabase
    .from("bank_transactions")
    .select("id, date, description, amount, reference")
    .eq("bank_account_id", bankAccountId)
    .order("created_at", { ascending: true })

  if (!txs || txs.length === 0) return { error: null, removed: 0 }

  const seen = new Set<string>()
  const duplicateIds: string[] = []

  for (const tx of txs) {
    const key = `${tx.date}|${tx.description}|${tx.amount}|${tx.reference || ""}`
    if (seen.has(key)) {
      duplicateIds.push(tx.id)
    } else {
      seen.add(key)
    }
  }

  if (duplicateIds.length > 0) {
    for (let i = 0; i < duplicateIds.length; i += 100) {
      const batch = duplicateIds.slice(i, i + 100)
      await supabase.from("bank_transactions").delete().in("id", batch)
    }
  }

  revalidatePath("/facturacao/contas-bancarias")
  return { error: null, removed: duplicateIds.length }
}

export async function clearAllTransactions(bankAccountId: string) {
  const supabase = await createClient()
  const { count } = await supabase
    .from("bank_transactions")
    .select("id", { count: "exact", head: true })
    .eq("bank_account_id", bankAccountId)

  await supabase.from("bank_transactions").delete().eq("bank_account_id", bankAccountId)

  // Reset balance to opening balance
  const { data: acc } = await supabase.from("bank_accounts").select("opening_balance").eq("id", bankAccountId).single()
  if (acc) {
    await supabase.from("bank_accounts").update({ current_balance: acc.opening_balance || 0 }).eq("id", bankAccountId)
  }

  revalidatePath("/facturacao/contas-bancarias")
  return { error: null, removed: count || 0 }
}

export async function importBankStatement(bankAccountId: string, fileContent: string, fileType: string = "csv") {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Não autenticado" }

  const { data: profile } = await supabase.from("profiles").select("organization_id").eq("id", user.id).single()
  if (!profile?.organization_id) return { error: "Sem organização" }

  let rows: string[][] = []

  if (fileType === "xlsx") {
    // Parse Excel using xlsx library (client sends JSON array)
    try {
      rows = JSON.parse(fileContent)
    } catch {
      return { error: "Erro ao processar ficheiro Excel. Certifique-se que o formato está correcto." }
    }
  } else {
    // Parse CSV
    const lines = fileContent.trim().split("\n")
    // Skip header
    const dataLines = lines.slice(1).filter((row) => row.trim())
    // Auto-detect separator (, or ;)
    const separator = lines[0]?.includes(";") ? ";" : ","
    rows = dataLines.map((row) => row.split(separator).map((c) => c.trim().replace(/"/g, "")))
  }

  function parseDate(val: string): string {
    if (!val) return new Date().toISOString().split("T")[0]
    const cleaned = val.trim()

    // yyyy-mm-dd (full ISO) - validate month <= 12
    if (/^\d{4}-\d{2}-\d{2}/.test(cleaned)) {
      const [y, m, d] = cleaned.substring(0, 10).split("-").map(Number)
      if (m > 12) return `${y}-${String(d).padStart(2, "0")}-${String(m).padStart(2, "0")}` // swap m/d
      return cleaned.substring(0, 10)
    }

    const parts = cleaned.split(/[\/\-\.]/)
    if (parts.length === 3) {
      const nums = parts.map(p => parseInt(p))
      const [a, b, c] = parts

      // dd/mm/yyyy (most common PT format)
      if (c.length === 4) {
        const month = nums[1] <= 12 ? b : a // swap if month > 12
        const day = nums[1] <= 12 ? a : b
        return `${c}-${month.toString().padStart(2, "0")}-${day.toString().padStart(2, "0")}`
      }

      // yyyy/mm/dd or yyyy-mm-dd (4-digit year first)
      if (a.length === 4) {
        const month = nums[1] <= 12 ? b : c // swap if needed
        const day = nums[1] <= 12 ? c : b
        return `${a}-${month.toString().padStart(2, "0")}-${day.toString().padStart(2, "0")}`
      }

      // yy-mm-dd or yy/mm/dd (2-digit year first)
      if (a.length === 2 && nums[0] >= 20) {
        const month = nums[1] <= 12 ? b : c
        const day = nums[1] <= 12 ? c : b
        return `20${a}-${month.toString().padStart(2, "0")}-${day.toString().padStart(2, "0")}`
      }

      // dd/mm/yy (2-digit year last)
      if (c.length === 2 && nums[2] < 20) {
        return `20${c}-${b.padStart(2, "0")}-${a.padStart(2, "0")}`
      }
      if (c.length === 2) {
        return `20${c}-${b.padStart(2, "0")}-${a.padStart(2, "0")}`
      }
    }

    // Fallback: try JS Date parse
    const d = new Date(cleaned)
    if (!isNaN(d.getTime())) return d.toISOString().split("T")[0]

    return new Date().toISOString().split("T")[0]
  }

  function parseAmount(val: string): number {
    if (!val) return 0
    // Handle "1.234,56" or "1,234.56" or "1234.56" or "1234,56"
    let cleaned = val.trim().replace(/\s/g, "")
    // If has both . and , determine which is decimal separator
    if (cleaned.includes(",") && cleaned.includes(".")) {
      if (cleaned.lastIndexOf(",") > cleaned.lastIndexOf(".")) {
        cleaned = cleaned.replace(/\./g, "").replace(",", ".") // 1.234,56 -> 1234.56
      } else {
        cleaned = cleaned.replace(/,/g, "") // 1,234.56 -> 1234.56
      }
    } else if (cleaned.includes(",")) {
      cleaned = cleaned.replace(",", ".")
    }
    return parseFloat(cleaned) || 0
  }

  const transactions = rows
    .filter((cols) => cols.length >= 3 && cols[0])
    .map((cols) => {
      const rawAmount = parseAmount(cols[2] || "0")
      // NEGATIVO = DÉBITO (saída/subtrai), POSITIVO = CRÉDITO (entrada/soma)
      const isDebit = rawAmount < 0
      return {
        organization_id: profile.organization_id,
        bank_account_id: bankAccountId,
        date: parseDate(cols[0]),
        description: (cols[1] || "").substring(0, 500),
        amount: Math.abs(rawAmount),
        type: isDebit ? ("debit" as const) : ("credit" as const),
        reference: (cols[3] || "").substring(0, 200) || null,
        imported_from: fileType,
        reconciled: false,
      }
    })
    .filter((t) => t.amount > 0)

  if (transactions.length === 0) return { error: "Nenhuma transacção encontrada no ficheiro.", count: 0 }

  // Insert in batches of 100 to handle large files
  for (let i = 0; i < transactions.length; i += 100) {
    const batch = transactions.slice(i, i + 100)
    const { error } = await supabase.from("bank_transactions").insert(batch)
    if (error) return { error: error.message }
  }

  // Update bank balance
  let balanceChange = 0
  for (const t of transactions) {
    balanceChange += t.type === "credit" ? t.amount : -t.amount
  }

  // Update bank balance directly
  const { data: bankData } = await supabase
    .from("bank_accounts")
    .select("current_balance")
    .eq("id", bankAccountId)
    .single()

  if (bankData) {
    await supabase
      .from("bank_accounts")
      .update({ current_balance: (bankData.current_balance || 0) + balanceChange })
      .eq("id", bankAccountId)
  }

  revalidatePath(`/facturacao/contas-bancarias/${bankAccountId}`)
  return { error: null, count: transactions.length }
}
