"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { PageHeader } from "@/components/shared/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { getSuppliers, createPurchaseInvoice } from "@/lib/actions/suppliers"
import { getProducts } from "@/lib/actions/products"
import { formatKz } from "@/lib/utils/format-currency"
import { Plus, Trash2, Loader2 } from "lucide-react"
import type { Product } from "@/types"

interface Supplier { id: string; name: string; nif: string | null }
interface Line { product_id: string; description: string; quantity: number; unit_price: number; tax_rate: number }

export default function NovaCompraPage() {
  const router = useRouter()
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [supplierId, setSupplierId] = useState("")
  const [supplierInvNum, setSupplierInvNum] = useState("")
  const [issueDate, setIssueDate] = useState(new Date().toISOString().split("T")[0])
  const [dueDate, setDueDate] = useState("")
  const [lines, setLines] = useState<Line[]>([{ product_id: "", description: "", quantity: 1, unit_price: 0, tax_rate: 14 }])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getSuppliers().then((r) => { if (r.data) setSuppliers(r.data as Supplier[]) })
    getProducts().then((r) => { if (r.data) setProducts(r.data) })
    const d = new Date(); d.setDate(d.getDate() + 30); setDueDate(d.toISOString().split("T")[0])
  }, [])

  function updateLine(i: number, field: keyof Line, value: string | number) {
    const nl = [...lines]; nl[i] = { ...nl[i], [field]: value }
    if (field === "product_id" && value) {
      const p = products.find((pr) => pr.id === value)
      if (p) { nl[i].description = p.name; nl[i].unit_price = p.cost_price || p.unit_price; nl[i].tax_rate = p.tax_exempt ? 0 : p.tax_rate }
    }
    setLines(nl)
  }

  const subtotal = lines.reduce((s, l) => s + l.quantity * l.unit_price, 0)
  const taxTotal = lines.reduce((s, l) => s + (l.quantity * l.unit_price * l.tax_rate) / 100, 0)

  async function handleSubmit() {
    if (!supplierId) { setError("Seleccione um fornecedor"); return }
    setLoading(true); setError(null)
    const result = await createPurchaseInvoice({
      supplier_id: supplierId, supplier_invoice_number: supplierInvNum || undefined,
      issue_date: issueDate, due_date: dueDate, items: lines,
    })
    if (result.error) { setError(result.error); setLoading(false) }
    else { router.push("/compras") }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Nova Factura de Compra" description="Registar uma factura de fornecedor" />
      {error && <div className="rounded-md bg-destructive/10 border border-destructive/20 p-3 text-sm text-destructive">{error}</div>}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardContent className="p-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Fornecedor *</label>
                  <select value={supplierId} onChange={(e) => setSupplierId(e.target.value)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" required>
                    <option value="">Seleccionar...</option>
                    {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Nº Factura Fornecedor</label>
                  <Input value={supplierInvNum} onChange={(e) => setSupplierInvNum(e.target.value)} placeholder="FT-00123" />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div><label className="text-sm font-medium mb-1.5 block">Data</label><Input type="date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} /></div>
                <div><label className="text-sm font-medium mb-1.5 block">Vencimento</label><Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} /></div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Itens</CardTitle>
                <Button variant="outline" size="sm" onClick={() => setLines([...lines, { product_id: "", description: "", quantity: 1, unit_price: 0, tax_rate: 14 }])}>
                  <Plus className="h-3 w-3" /> Linha
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-4 pt-0 space-y-2">
              {lines.map((line, i) => {
                const lt = line.quantity * line.unit_price * (1 + line.tax_rate / 100)
                return (
                  <div key={i} className="grid grid-cols-12 gap-2 items-center">
                    <select className="col-span-3 h-9 rounded-md border border-input bg-background px-2 text-sm" value={line.product_id} onChange={(e) => updateLine(i, "product_id", e.target.value)}>
                      <option value="">Artigo...</option>
                      {products.map((p) => <option key={p.id} value={p.id}>{p.code ? `${p.code} - ` : ""}{p.name}</option>)}
                    </select>
                    <Input className="col-span-3 h-9" value={line.description} onChange={(e) => updateLine(i, "description", e.target.value)} placeholder="Descrição" />
                    <Input className="col-span-1 h-9" type="number" value={line.quantity} onChange={(e) => updateLine(i, "quantity", parseFloat(e.target.value) || 0)} />
                    <Input className="col-span-2 h-9" type="number" value={line.unit_price} onChange={(e) => updateLine(i, "unit_price", parseFloat(e.target.value) || 0)} />
                    <Input className="col-span-1 h-9" type="number" value={line.tax_rate} onChange={(e) => updateLine(i, "tax_rate", parseFloat(e.target.value) || 0)} />
                    <span className="col-span-1 text-right text-sm font-medium">{formatKz(lt)}</span>
                    <Button className="col-span-1" variant="ghost" size="icon" onClick={() => lines.length > 1 && setLines(lines.filter((_, j) => j !== i))}><Trash2 className="h-3 w-3" /></Button>
                  </div>
                )
              })}
            </CardContent>
          </Card>
        </div>

        <Card className="sticky top-20 h-fit">
          <CardHeader><CardTitle className="text-base">Resumo</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">Subtotal</span><span>{formatKz(subtotal)}</span></div>
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">IVA</span><span>{formatKz(taxTotal)}</span></div>
            <div className="border-t pt-3 flex justify-between font-semibold text-lg"><span>Total</span><span>{formatKz(subtotal + taxTotal)}</span></div>
            <div className="pt-4 space-y-2">
              <Button className="w-full" onClick={handleSubmit} disabled={loading}>
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}{loading ? "A guardar..." : "Registar Compra"}
              </Button>
              <Button variant="outline" className="w-full" onClick={() => router.back()}>Cancelar</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
