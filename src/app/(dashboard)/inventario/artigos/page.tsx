"use client"

import { useEffect, useState } from "react"
import { PageHeader } from "@/components/shared/page-header"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { EmptyState } from "@/components/shared/empty-state"
import { getProducts, createProduct } from "@/lib/actions/products"
import { formatKz } from "@/lib/utils/format-currency"
import { Plus, Package, Loader2, Search, Download } from "lucide-react"
import { exportToPDF, exportToExcel } from "@/lib/utils/export"
import type { Product } from "@/types"

export default function ArtigosPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState("")

  useEffect(() => { loadProducts() }, [])
  async function loadProducts() { const r = await getProducts(); if (r.data) setProducts(r.data); setLoading(false) }

  async function handleSubmit(formData: FormData) {
    setSaving(true); setError(null)
    const result = await createProduct(formData)
    if (result.error) { setError(result.error); setSaving(false) }
    else { setShowForm(false); setSaving(false); await loadProducts() }
  }

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(filter.toLowerCase()) ||
    (p.code || "").toLowerCase().includes(filter.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <PageHeader title="Artigos" description="Bens e serviços — catálogo de artigos">
        <Button variant="outline" size="sm" onClick={() => exportToPDF({ title: "Catálogo de Artigos", headers: ["Código","Nome","Tipo","Un.","Preço Venda","Preço Custo","IVA","Stock"], rows: products.map(p=>[p.code||"-",p.name,p.type==="service"?"Serviço":"Bem",p.unit,formatKz(p.unit_price),formatKz(p.cost_price),p.tax_exempt?"Isento":`${p.tax_rate}%`,p.type==="service"?"-":String(p.stock_quantity)]), filename: `Artigos_${new Date().toISOString().slice(0,10)}`, orientation: "landscape" })}><Download className="h-3 w-3" /> PDF</Button>
        <Button variant="outline" size="sm" onClick={() => exportToExcel({ title: "Catálogo de Artigos", headers: ["Código","Nome","Tipo","Unidade","Preço Venda","Preço Custo","IVA%","Stock"], rows: products.map(p=>[p.code||"",p.name,p.type,p.unit,p.unit_price,p.cost_price,p.tax_rate,p.stock_quantity]), filename: `Artigos_${new Date().toISOString().slice(0,10)}` })}><Download className="h-3 w-3" /> Excel</Button>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4" /> Novo Artigo
        </Button>
      </PageHeader>

      {showForm && (
        <Card className="border-primary/20">
          <CardContent className="p-6">
            <h3 className="font-semibold mb-4">Criar Novo Artigo</h3>
            {error && <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive mb-4">{error}</div>}
            <form action={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Tipo *</label>
                  <select name="type" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" required>
                    <option value="product">Bem (Produto)</option>
                    <option value="service">Serviço</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Código / SKU</label>
                  <Input name="code" placeholder="PRD-001" />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-sm font-medium mb-1.5 block">Nome do Artigo *</label>
                  <Input name="name" placeholder="Nome do produto ou serviço" required />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-sm font-medium mb-1.5 block">Descrição</label>
                  <Input name="description" placeholder="Descrição detalhada" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Unidade</label>
                  <select name="unit" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                    <option value="un">Unidade (un)</option>
                    <option value="kg">Quilograma (kg)</option>
                    <option value="lt">Litro (lt)</option>
                    <option value="hr">Hora (hr)</option>
                    <option value="m">Metro (m)</option>
                    <option value="m2">Metro² (m²)</option>
                    <option value="cx">Caixa (cx)</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Categoria</label>
                  <Input name="category" placeholder="Ex: Material Escritório" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Preço de Venda (Kz) *</label>
                  <Input name="unit_price" type="number" step="0.01" min="0" placeholder="0,00" required />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Preço de Custo (Kz)</label>
                  <Input name="cost_price" type="number" step="0.01" min="0" placeholder="0,00" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Taxa IVA (%)</label>
                  <select name="tax_rate" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                    <option value="14">14% (Normal)</option>
                    <option value="7">7% (Reduzida)</option>
                    <option value="5">5% (Intermédia)</option>
                    <option value="0">0% (Isento)</option>
                  </select>
                </div>
                <div className="flex items-end gap-2 pb-1">
                  <input type="checkbox" name="tax_exempt" value="true" id="tax_exempt" className="rounded" />
                  <label htmlFor="tax_exempt" className="text-sm">Isento de IVA</label>
                </div>
              </div>
              <div className="flex gap-3">
                <Button type="submit" disabled={saving}>{saving && <Loader2 className="h-4 w-4 animate-spin" />}{saving ? "A guardar..." : "Criar Artigo"}</Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancelar</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {!loading && products.length === 0 && !showForm ? (
        <EmptyState icon={Package} title="Sem artigos" description="Crie os seus artigos (bens e serviços) para usar nas facturas e compras." actionLabel="Criar Artigo" onAction={() => setShowForm(true)} />
      ) : products.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <div className="relative mb-4 max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Pesquisar artigos..." className="pl-9" value={filter} onChange={(e) => setFilter(e.target.value)} />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left">
                    <th className="pb-3 font-medium text-muted-foreground">Código</th>
                    <th className="pb-3 font-medium text-muted-foreground">Nome</th>
                    <th className="pb-3 font-medium text-muted-foreground text-center">Tipo</th>
                    <th className="pb-3 font-medium text-muted-foreground text-center">Un.</th>
                    <th className="pb-3 font-medium text-muted-foreground text-right">Preço Venda</th>
                    <th className="pb-3 font-medium text-muted-foreground text-right">Preço Custo</th>
                    <th className="pb-3 font-medium text-muted-foreground text-center">IVA</th>
                    <th className="pb-3 font-medium text-muted-foreground text-center">Stock</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p) => (
                    <tr key={p.id} className="border-b last:border-0 hover:bg-muted/50 cursor-pointer">
                      <td className="py-3 font-mono text-xs">{p.code || "-"}</td>
                      <td className="py-3 font-medium">{p.name}</td>
                      <td className="py-3 text-center">
                        <Badge variant={p.type === "service" ? "secondary" : "default"}>
                          {p.type === "service" ? "Serviço" : "Bem"}
                        </Badge>
                      </td>
                      <td className="py-3 text-center text-muted-foreground">{p.unit}</td>
                      <td className="py-3 text-right">{formatKz(p.unit_price)}</td>
                      <td className="py-3 text-right text-muted-foreground">{formatKz(p.cost_price)}</td>
                      <td className="py-3 text-center">{p.tax_exempt ? "Isento" : `${p.tax_rate}%`}</td>
                      <td className="py-3 text-center">{p.type === "service" ? "-" : p.stock_quantity}</td>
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
