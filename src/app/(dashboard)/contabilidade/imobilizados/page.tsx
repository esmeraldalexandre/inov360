"use client"

import { useEffect, useState } from "react"
import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { EmptyState } from "@/components/shared/empty-state"
import { getFixedAssets, createFixedAsset, runDepreciation } from "@/lib/actions/fixed-assets"
import { DEPRECIATION_CATEGORIES } from "@/lib/constants/depreciation-rates"
import { formatKz } from "@/lib/utils/format-currency"
import { formatDate } from "@/lib/utils/format-date"
import { Plus, PackageOpen, Loader2, Play, Calculator } from "lucide-react"

interface FixedAsset {
  id: string
  code: string | null
  name: string
  category: string
  acquisition_date: string
  acquisition_value: number
  residual_value: number
  useful_life_years: number
  depreciation_rate: number
  accumulated_depreciation: number
  net_book_value: number
  status: string
}

export default function ImobilizadosPage() {
  const [assets, setAssets] = useState<FixedAsset[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [depreciating, setDepreciating] = useState(false)
  const [depResult, setDepResult] = useState<string | null>(null)
  const [selectedCategory, setSelectedCategory] = useState("")
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadAssets()
  }, [])

  async function loadAssets() {
    const res = await getFixedAssets()
    if (res.data) setAssets(res.data as FixedAsset[])
    setLoading(false)
  }

  async function handleSubmit(formData: FormData) {
    setSaving(true)
    setError(null)
    const cat = DEPRECIATION_CATEGORIES.find((c) => c.category === selectedCategory)
    if (cat) {
      formData.set("category", cat.category)
      formData.set("useful_life_years", String(cat.life))
      formData.set("depreciation_rate", String(cat.rate))
    }
    const result = await createFixedAsset(formData)
    if (result.error) {
      setError(result.error)
    } else {
      setShowForm(false)
      await loadAssets()
    }
    setSaving(false)
  }

  async function handleRunDepreciation() {
    setDepreciating(true)
    setDepResult(null)
    const now = new Date()
    const result = await runDepreciation(now.getMonth() + 1, now.getFullYear())
    if (result.error) {
      setDepResult(`Erro: ${result.error}`)
    } else {
      setDepResult(`${result.count} activo(s) amortizado(s) com sucesso!`)
      await loadAssets()
    }
    setDepreciating(false)
  }

  const totalAcquisition = assets.reduce((s, a) => s + a.acquisition_value, 0)
  const totalAccumulated = assets.reduce((s, a) => s + a.accumulated_depreciation, 0)
  const totalNetBook = assets.reduce((s, a) => s + a.net_book_value, 0)

  return (
    <div className="space-y-6">
      <PageHeader title="Imobilizados" description="Activos fixos — Amortização automática (Lei 207/15)">
        <Button variant="outline" onClick={handleRunDepreciation} disabled={depreciating}>
          {depreciating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
          {depreciating ? "A processar..." : "Processar Amortização"}
        </Button>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4" /> Novo Activo
        </Button>
      </PageHeader>

      {depResult && (
        <div className={`rounded-md p-3 text-sm ${depResult.startsWith("Erro") ? "bg-destructive/10 text-destructive" : "bg-success/10 text-success"}`}>
          {depResult}
        </div>
      )}

      {assets.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard title="Valor de Aquisição" value={formatKz(totalAcquisition)} icon={PackageOpen} />
          <StatCard title="Amortização Acumulada" value={formatKz(totalAccumulated)} icon={Calculator} />
          <StatCard title="Valor Líquido Contab." value={formatKz(totalNetBook)} icon={Calculator} description="Net book value" />
        </div>
      )}

      {/* New Asset Form */}
      {showForm && (
        <Card className="border-primary/20">
          <CardHeader><CardTitle className="text-base">Registar Novo Activo Fixo</CardTitle></CardHeader>
          <CardContent>
            {error && <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive mb-4">{error}</div>}
            <form action={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Categoria (Lei 207/15)</label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    required
                  >
                    <option value="">Seleccionar categoria...</option>
                    {DEPRECIATION_CATEGORIES.map((c) => (
                      <option key={c.category} value={c.category}>
                        {c.category} ({c.rate}% — {c.life} anos)
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Nome do Bem *</label>
                  <Input name="name" placeholder="Ex: Computador Dell Latitude" required />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Código</label>
                  <Input name="code" placeholder="AF-001" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Data de Aquisição *</label>
                  <Input name="acquisition_date" type="date" required />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Valor de Aquisição (Kz) *</label>
                  <Input name="acquisition_value" type="number" step="0.01" min="0" required placeholder="0,00" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Valor Residual (Kz)</label>
                  <Input name="residual_value" type="number" step="0.01" min="0" defaultValue="0" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Localização</label>
                  <Input name="location" placeholder="Escritório, Armazém..." />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Fornecedor</label>
                  <Input name="supplier" placeholder="Nome do fornecedor" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Ref. Factura</label>
                  <Input name="invoice_reference" placeholder="FT 2026/00001" />
                </div>
              </div>
              <div className="flex gap-3">
                <Button type="submit" disabled={saving}>
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {saving ? "A guardar..." : "Registar Activo"}
                </Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancelar</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Assets List */}
      {!loading && assets.length === 0 && !showForm ? (
        <EmptyState
          icon={PackageOpen}
          title="Sem activos fixos"
          description="Registe os activos fixos da empresa para calcular amortizações automáticas conforme a Lei 207/15."
          actionLabel="Registar Activo"
          onAction={() => setShowForm(true)}
        />
      ) : assets.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-base">Mapa de Imobilizados</CardTitle></CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left">
                    <th className="pb-3 font-medium text-muted-foreground">Código</th>
                    <th className="pb-3 font-medium text-muted-foreground">Designação</th>
                    <th className="pb-3 font-medium text-muted-foreground">Categoria</th>
                    <th className="pb-3 font-medium text-muted-foreground">Data Aquisição</th>
                    <th className="pb-3 font-medium text-muted-foreground text-right">Valor Aquisição</th>
                    <th className="pb-3 font-medium text-muted-foreground text-right">Amort. Acumulada</th>
                    <th className="pb-3 font-medium text-muted-foreground text-right">Valor Líquido</th>
                    <th className="pb-3 font-medium text-muted-foreground text-center">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {assets.map((a) => (
                    <tr key={a.id} className="border-b last:border-0 hover:bg-muted/50">
                      <td className="py-3 font-mono text-xs">{a.code || "-"}</td>
                      <td className="py-3 font-medium">{a.name}</td>
                      <td className="py-3 text-muted-foreground text-xs">{a.category}</td>
                      <td className="py-3 text-muted-foreground">{formatDate(a.acquisition_date)}</td>
                      <td className="py-3 text-right">{formatKz(a.acquisition_value)}</td>
                      <td className="py-3 text-right text-muted-foreground">{formatKz(a.accumulated_depreciation)}</td>
                      <td className="py-3 text-right font-medium">{formatKz(a.net_book_value)}</td>
                      <td className="py-3 text-center">
                        <Badge variant={a.status === "active" ? "success" : a.status === "fully_depreciated" ? "secondary" : "outline"}>
                          {a.status === "active" ? "Activo" : a.status === "fully_depreciated" ? "Amortizado" : a.status === "disposed" ? "Abatido" : a.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
