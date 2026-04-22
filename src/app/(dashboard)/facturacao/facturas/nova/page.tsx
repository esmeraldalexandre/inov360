"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { PageHeader } from "@/components/shared/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { getCustomers } from "@/lib/actions/customers"
import { getProducts } from "@/lib/actions/products"
import { createInvoice } from "@/lib/actions/invoices"
import { formatKz } from "@/lib/utils/format-currency"
import { Plus, Trash2, Loader2 } from "lucide-react"
import type { Customer, Product } from "@/types"

interface InvoiceLine {
  product_id: string
  description: string
  quantity: number
  unit_price: number
  tax_rate: number
}

export default function NovaFacturaPage() {
  const router = useRouter()
  const [customers, setCustomers] = useState<Customer[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [docType, setDocType] = useState<"invoice" | "proforma">("invoice")
  const [customerId, setCustomerId] = useState("")
  const [issueDate, setIssueDate] = useState(new Date().toISOString().split("T")[0])
  const [dueDate, setDueDate] = useState("")
  const [paymentMethod, setPaymentMethod] = useState("")
  const [notes, setNotes] = useState("")
  const [lines, setLines] = useState<InvoiceLine[]>([
    { product_id: "", description: "", quantity: 1, unit_price: 0, tax_rate: 14 },
  ])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getCustomers().then((res) => { if (res.data) setCustomers(res.data) })
    getProducts().then((res) => { if (res.data) setProducts(res.data) })
    // Set default due date to 30 days
    const due = new Date()
    due.setDate(due.getDate() + 30)
    setDueDate(due.toISOString().split("T")[0])
  }, [])

  function addLine() {
    setLines([...lines, { product_id: "", description: "", quantity: 1, unit_price: 0, tax_rate: 14 }])
  }

  function removeLine(index: number) {
    if (lines.length > 1) setLines(lines.filter((_, i) => i !== index))
  }

  function updateLine(index: number, field: keyof InvoiceLine, value: string | number) {
    const newLines = [...lines]
    newLines[index] = { ...newLines[index], [field]: value }
    // Auto-fill from product
    if (field === "product_id" && value) {
      const product = products.find((p) => p.id === value)
      if (product) {
        newLines[index].description = product.name
        newLines[index].unit_price = product.unit_price
        newLines[index].tax_rate = product.tax_exempt ? 0 : product.tax_rate
      }
    }
    setLines(newLines)
  }

  const subtotal = lines.reduce((sum, l) => sum + l.quantity * l.unit_price, 0)
  const taxTotal = lines.reduce((sum, l) => sum + (l.quantity * l.unit_price * l.tax_rate) / 100, 0)
  const total = subtotal + taxTotal

  async function handleSubmit() {
    if (!customerId) { setError("Seleccione um cliente"); return }
    if (lines.some((l) => !l.description)) { setError("Preencha a descrição de todas as linhas"); return }

    setLoading(true)
    setError(null)

    const result = await createInvoice({
      customer_id: customerId,
      issue_date: issueDate,
      due_date: dueDate,
      payment_method: paymentMethod || undefined,
      notes: notes || undefined,
      items: lines,
      type: docType,
    })

    if (result.error) {
      setError(result.error)
      setLoading(false)
    } else {
      router.push("/facturacao/facturas")
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title={docType === "proforma" ? "Nova Proforma" : "Nova Factura"} description={docType === "proforma" ? "Criar uma factura proforma" : "Criar uma nova factura"} />

      {error && (
        <div className="rounded-md bg-destructive/10 border border-destructive/20 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {/* Document Type */}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setDocType("invoice")}
              className={`flex-1 py-2.5 px-4 rounded-lg border-2 text-sm font-medium transition-all cursor-pointer ${docType === "invoice" ? "border-blue-900 bg-blue-900/5 text-blue-900" : "border-border hover:border-muted-foreground/30"}`}
            >
              Factura
            </button>
            <button
              type="button"
              onClick={() => setDocType("proforma")}
              className={`flex-1 py-2.5 px-4 rounded-lg border-2 text-sm font-medium transition-all cursor-pointer ${docType === "proforma" ? "border-blue-900 bg-blue-900/5 text-blue-900" : "border-border hover:border-muted-foreground/30"}`}
            >
              Factura Proforma
            </button>
          </div>

          {/* Client & Dates */}
          <Card>
            <CardContent className="p-4 space-y-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Cliente</label>
                <select
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  required
                >
                  <option value="">Seleccionar cliente...</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} {c.nif ? `(NIF: ${c.nif})` : ""}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Data Emissão</label>
                  <Input type="date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Data Vencimento</label>
                  <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Método Pagamento</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="">Seleccionar...</option>
                    <option value="transferencia">Transferência Bancária</option>
                    <option value="numerario">Numerário</option>
                    <option value="cheque">Cheque</option>
                    <option value="multicaixa">Multicaixa Express</option>
                    <option value="tpa">TPA</option>
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Line Items */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Itens da Factura</CardTitle>
                <Button variant="outline" size="sm" onClick={addLine}>
                  <Plus className="h-3 w-3" /> Adicionar Linha
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="space-y-3">
                {/* Header */}
                <div className="grid grid-cols-12 gap-2 text-xs font-medium text-muted-foreground">
                  <div className="col-span-3">Produto</div>
                  <div className="col-span-3">Descrição</div>
                  <div className="col-span-1">Qtd</div>
                  <div className="col-span-2">Preço Unit.</div>
                  <div className="col-span-1">IVA%</div>
                  <div className="col-span-1 text-right">Total</div>
                  <div className="col-span-1"></div>
                </div>

                {lines.map((line, i) => {
                  const lineTotal = line.quantity * line.unit_price * (1 + line.tax_rate / 100)
                  return (
                    <div key={i} className="grid grid-cols-12 gap-2 items-center">
                      <div className="col-span-3">
                        <select
                          value={line.product_id}
                          onChange={(e) => updateLine(i, "product_id", e.target.value)}
                          className="flex h-9 w-full rounded-md border border-input bg-background px-2 py-1 text-sm"
                        >
                          <option value="">Seleccionar...</option>
                          {products.map((p) => (
                            <option key={p.id} value={p.id}>{p.code ? `${p.code} - ` : ""}{p.name}</option>
                          ))}
                        </select>
                      </div>
                      <div className="col-span-3">
                        <Input
                          value={line.description}
                          onChange={(e) => updateLine(i, "description", e.target.value)}
                          placeholder="Descrição"
                          className="h-9"
                        />
                      </div>
                      <div className="col-span-1">
                        <Input
                          type="number"
                          value={line.quantity}
                          onChange={(e) => updateLine(i, "quantity", parseFloat(e.target.value) || 0)}
                          className="h-9"
                          min="0"
                          step="1"
                        />
                      </div>
                      <div className="col-span-2">
                        <Input
                          type="number"
                          value={line.unit_price}
                          onChange={(e) => updateLine(i, "unit_price", parseFloat(e.target.value) || 0)}
                          className="h-9"
                          min="0"
                          step="0.01"
                        />
                      </div>
                      <div className="col-span-1">
                        <Input
                          type="number"
                          value={line.tax_rate}
                          onChange={(e) => updateLine(i, "tax_rate", parseFloat(e.target.value) || 0)}
                          className="h-9"
                          min="0"
                          max="100"
                        />
                      </div>
                      <div className="col-span-1 text-right text-sm font-medium">
                        {formatKz(lineTotal)}
                      </div>
                      <div className="col-span-1 text-center">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => removeLine(i)} disabled={lines.length === 1}>
                          <Trash2 className="h-3 w-3 text-muted-foreground" />
                        </Button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          <div>
            <label className="text-sm font-medium mb-1.5 block">Notas</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground"
              placeholder="Notas adicionais..."
            />
          </div>
        </div>

        {/* Summary */}
        <div>
          <Card className="sticky top-20">
            <CardHeader>
              <CardTitle className="text-base">Resumo</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatKz(subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">IVA</span>
                <span>{formatKz(taxTotal)}</span>
              </div>
              <div className="border-t pt-3 flex justify-between font-semibold text-lg">
                <span>Total</span>
                <span>{formatKz(total)}</span>
              </div>

              <div className="pt-4 space-y-2">
                <Button className="w-full" onClick={handleSubmit} disabled={loading}>
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  {loading ? "A criar..." : docType === "proforma" ? "Criar Proforma" : "Criar Factura"}
                </Button>
                <Button variant="outline" className="w-full" onClick={() => router.back()}>
                  Cancelar
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
