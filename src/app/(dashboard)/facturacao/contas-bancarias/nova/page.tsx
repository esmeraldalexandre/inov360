"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { PageHeader } from "@/components/shared/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ANGOLA_BANKS } from "@/lib/constants/angola-banks"
import { createBankAccount } from "@/lib/actions/bank-accounts"
import { Loader2 } from "lucide-react"

export default function NovContaBancariaPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedBank, setSelectedBank] = useState("")

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    setError(null)

    const bank = ANGOLA_BANKS.find((b) => b.code === selectedBank)
    if (bank) {
      formData.set("bank_name", bank.name)
      formData.set("bank_code", bank.code)
      formData.set("swift", bank.swift)
    }

    const result = await createBankAccount(formData)
    if (result.error) {
      setError(result.error)
      setLoading(false)
    } else {
      router.push("/facturacao/contas-bancarias")
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Nova Conta Bancária" description="Adicionar uma conta bancária da empresa" />

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle className="text-base">Dados da Conta</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-md bg-destructive/10 border border-destructive/20 p-3 text-sm text-destructive">
                {error}
              </div>
            )}

            <div>
              <label className="text-sm font-medium mb-1.5 block">Banco</label>
              <select
                value={selectedBank}
                onChange={(e) => setSelectedBank(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                required
              >
                <option value="">Seleccionar banco...</option>
                {ANGOLA_BANKS.map((bank) => (
                  <option key={bank.code} value={bank.code}>
                    {bank.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Tipo de Conta</label>
                <select
                  name="account_type"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="corrente">Conta Corrente</option>
                  <option value="poupanca">Poupança</option>
                  <option value="salarios">Salários</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Número da Conta</label>
                <Input name="account_number" placeholder="000000000000" />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-1.5 block">IBAN</label>
              <Input name="iban" placeholder="AO06 0000 0000 0000 0000 0000 0" />
            </div>

            <div>
              <label className="text-sm font-medium mb-1.5 block">Saldo Inicial (Kz)</label>
              <Input name="opening_balance" type="number" step="0.01" placeholder="0,00" defaultValue="0" />
            </div>

            <div className="flex items-center gap-2">
              <input type="checkbox" name="is_primary" value="true" id="is_primary" className="rounded" />
              <label htmlFor="is_primary" className="text-sm">Conta principal</label>
            </div>

            <div className="flex gap-3 pt-4">
              <Button type="submit" disabled={loading}>
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {loading ? "A guardar..." : "Guardar Conta"}
              </Button>
              <Button type="button" variant="outline" onClick={() => router.back()}>
                Cancelar
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
