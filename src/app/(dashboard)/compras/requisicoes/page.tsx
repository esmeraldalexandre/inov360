"use client"

import { useEffect, useState } from "react"
import { PageHeader } from "@/components/shared/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { EmptyState } from "@/components/shared/empty-state"
import { getRequisitions, createRequisition, approveRequisition, rejectRequisition } from "@/lib/actions/requisitions"
import { getProducts } from "@/lib/actions/products"
import { formatKz } from "@/lib/utils/format-currency"
import { formatDate } from "@/lib/utils/format-date"
import { Plus, ClipboardList, Trash2, Loader2, Check, X } from "lucide-react"
import type { Product } from "@/types"

interface ReqRow {
  id: string; number: string; status: string; department: string | null
  reason: string; total_estimated: number; requested_by_name: string | null; created_at: string
  items: { id: string; description: string; quantity: number; estimated_price: number; line_total: number }[]
}

interface Line { product_id: string; description: string; quantity: number; estimated_price: number }

const STATUS_MAP: Record<string, { label: string; variant: "default" | "success" | "warning" | "destructive" | "secondary" }> = {
  pending: { label: "Pendente", variant: "warning" },
  approved: { label: "Aprovada", variant: "success" },
  rejected: { label: "Rejeitada", variant: "destructive" },
  fulfilled: { label: "Satisfeita", variant: "default" },
  cancelled: { label: "Cancelada", variant: "secondary" },
}

export default function RequisicoesPage() {
  const [reqs, setReqs] = useState<ReqRow[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [reason, setReason] = useState("")
  const [department, setDepartment] = useState("")
  const [notes, setNotes] = useState("")
  const [lines, setLines] = useState<Line[]>([{ product_id: "", description: "", quantity: 1, estimated_price: 0 }])
  const [expandedReq, setExpandedReq] = useState<string | null>(null)

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    const [reqRes, prodRes] = await Promise.all([getRequisitions(), getProducts()])
    if (reqRes.data) setReqs(reqRes.data as unknown as ReqRow[])
    if (prodRes.data) setProducts(prodRes.data)
    setLoading(false)
  }

  function updateLine(i: number, field: keyof Line, value: string | number) {
    const nl = [...lines]; nl[i] = { ...nl[i], [field]: value }
    if (field === "product_id" && value) {
      const p = products.find(pr => pr.id === value)
      if (p) { nl[i].description = p.name; nl[i].estimated_price = p.unit_price }
    }
    setLines(nl)
  }

  async function handleSubmit() {
    if (!reason.trim()) { setError("Preencha o motivo da requisição"); return }
    if (lines.some(l => !l.description)) { setError("Preencha a descrição de todos os artigos"); return }
    setSaving(true); setError(null)
    const result = await createRequisition({ reason, department, notes, items: lines })
    if (result.error) { setError(result.error); setSaving(false) }
    else {
      setShowForm(false); setSaving(false)
      setReason(""); setDepartment(""); setNotes("")
      setLines([{ product_id: "", description: "", quantity: 1, estimated_price: 0 }])
      await loadData()
    }
  }

  const totalEstimated = lines.reduce((s, l) => s + l.quantity * l.estimated_price, 0)

  return (
    <div className="space-y-4">
      <PageHeader title="Requisições Internas" description="Solicitações internas de compra de artigos e serviços">
        <Button size="sm" onClick={() => setShowForm(!showForm)}><Plus className="h-3 w-3" /> Nova Requisição</Button>
      </PageHeader>

      {/* New Requisition Form */}
      {showForm && <Card className="border-primary/20"><CardContent className="p-6">
        <h3 className="font-semibold mb-4">Nova Requisição Interna</h3>
        {error && <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive mb-4">{error}</div>}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mb-5">
          <div><label className="text-sm font-medium mb-1 block">Motivo / Justificação *</label><Input value={reason} onChange={e => setReason(e.target.value)} placeholder="Ex.: Material para escritório" required /></div>
          <div><label className="text-sm font-medium mb-1 block">Departamento</label>
            <select value={department} onChange={e => setDepartment(e.target.value)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
              <option value="">Seleccionar...</option>
              <option>Administração</option><option>Financeiro</option><option>Comercial</option><option>RH</option><option>TI</option><option>Jurídico</option><option>Marketing</option><option>Operações</option>
            </select></div>
          <div><label className="text-sm font-medium mb-1 block">Notas</label><Input value={notes} onChange={e => setNotes(e.target.value)} placeholder="Observações adicionais" /></div>
        </div>

        {/* Line Items */}
        <div className="mb-5">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-semibold">Artigos Solicitados</h4>
            <Button variant="outline" size="sm" onClick={() => setLines([...lines, { product_id: "", description: "", quantity: 1, estimated_price: 0 }])}><Plus className="h-3 w-3" /> Linha</Button>
          </div>
          <div className="space-y-2">
            <div className="grid grid-cols-12 gap-2 text-xs font-medium text-muted-foreground px-1">
              <div className="col-span-3">Artigo</div><div className="col-span-3">Descrição</div><div className="col-span-2">Qtd.</div><div className="col-span-2">Valor Est. (Kz)</div><div className="col-span-1 text-right">Total</div><div className="col-span-1"></div>
            </div>
            {lines.map((line, i) => (
              <div key={i} className="grid grid-cols-12 gap-2 items-center">
                <select className="col-span-3 h-9 rounded-md border border-input bg-background px-2 text-sm" value={line.product_id} onChange={e => updateLine(i, "product_id", e.target.value)}>
                  <option value="">Seleccionar...</option>
                  {products.map(p => <option key={p.id} value={p.id}>{p.code ? `${p.code} - ` : ""}{p.name}</option>)}
                </select>
                <Input className="col-span-3 h-9" value={line.description} onChange={e => updateLine(i, "description", e.target.value)} placeholder="Descrição" />
                <Input className="col-span-2 h-9" type="number" value={line.quantity} onChange={e => updateLine(i, "quantity", parseFloat(e.target.value) || 0)} min="0" />
                <Input className="col-span-2 h-9" type="number" value={line.estimated_price} onChange={e => updateLine(i, "estimated_price", parseFloat(e.target.value) || 0)} min="0" step="0.01" />
                <span className="col-span-1 text-right text-sm font-medium">{formatKz(line.quantity * line.estimated_price)}</span>
                <Button className="col-span-1" variant="ghost" size="icon" onClick={() => lines.length > 1 && setLines(lines.filter((_, j) => j !== i))} disabled={lines.length === 1}><Trash2 className="h-3 w-3" /></Button>
              </div>
            ))}
          </div>
          <div className="flex justify-end mt-3 pt-3 border-t">
            <div className="text-sm"><span className="text-muted-foreground mr-2">Total Estimado:</span><span className="font-bold text-lg">{formatKz(totalEstimated)}</span></div>
          </div>
        </div>

        <div className="flex gap-3">
          <Button onClick={handleSubmit} disabled={saving}>{saving && <Loader2 className="h-4 w-4 animate-spin" />}{saving ? "A criar..." : "Criar Requisição"}</Button>
          <Button variant="outline" onClick={() => setShowForm(false)}>Cancelar</Button>
        </div>
      </CardContent></Card>}

      {/* Requisitions List */}
      {!loading && reqs.length === 0 && !showForm ? (
        <EmptyState icon={ClipboardList} title="Sem requisições" description="Crie uma requisição interna para solicitar artigos ou serviços." actionLabel="Nova Requisição" onAction={() => setShowForm(true)} />
      ) : reqs.length > 0 && (
        <Card><CardContent className="p-0">
          <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b bg-muted/30 text-left">
            <th className="p-3 font-medium text-muted-foreground">Nº Requisição</th>
            <th className="p-3 font-medium text-muted-foreground">Motivo</th>
            <th className="p-3 font-medium text-muted-foreground">Departamento</th>
            <th className="p-3 font-medium text-muted-foreground">Solicitante</th>
            <th className="p-3 font-medium text-muted-foreground">Data</th>
            <th className="p-3 font-medium text-muted-foreground text-right">Valor Est.</th>
            <th className="p-3 font-medium text-muted-foreground text-center">Estado</th>
            <th className="p-3 font-medium text-muted-foreground text-center">Acções</th>
          </tr></thead><tbody>
            {reqs.map(r => (<>
              <tr key={r.id} className="border-b hover:bg-muted/50 cursor-pointer" onClick={() => setExpandedReq(expandedReq === r.id ? null : r.id)}>
                <td className="p-3 font-mono text-xs font-semibold text-primary">{r.number}</td>
                <td className="p-3 font-medium">{r.reason}</td>
                <td className="p-3 text-muted-foreground">{r.department || "-"}</td>
                <td className="p-3">{r.requested_by_name && <div className="flex items-center gap-1.5"><div className="h-6 w-6 rounded-full bg-primary text-[9px] text-primary-foreground flex items-center justify-center font-semibold shrink-0">{r.requested_by_name.charAt(0)}</div><span className="text-xs">{r.requested_by_name}</span></div>}</td>
                <td className="p-3 text-muted-foreground text-xs">{formatDate(r.created_at)}</td>
                <td className="p-3 text-right font-medium">{formatKz(r.total_estimated)}</td>
                <td className="p-3 text-center"><Badge variant={STATUS_MAP[r.status]?.variant || "default"}>{STATUS_MAP[r.status]?.label || r.status}</Badge></td>
                <td className="p-3 text-center">{r.status === "pending" && <div className="flex items-center justify-center gap-1">
                  <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-green-600" onClick={async (e) => { e.stopPropagation(); await approveRequisition(r.id); await loadData() }}><Check className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-red-600" onClick={async (e) => { e.stopPropagation(); await rejectRequisition(r.id); await loadData() }}><X className="h-4 w-4" /></Button>
                </div>}</td>
              </tr>
              {expandedReq === r.id && r.items && r.items.length > 0 && <tr key={r.id + "-items"}><td colSpan={8} className="p-0">
                <div className="bg-muted/20 px-6 py-3 border-b"><table className="w-full text-xs"><thead><tr className="text-muted-foreground">
                  <th className="text-left pb-1 w-8">#</th><th className="text-left pb-1">Artigo</th><th className="text-center pb-1 w-20">Qtd.</th><th className="text-right pb-1 w-28">Preço Est.</th><th className="text-right pb-1 w-28">Total</th>
                </tr></thead><tbody>
                  {r.items.map((item, idx) => <tr key={item.id} className="border-t border-border/30"><td className="py-1.5">{idx + 1}</td><td className="py-1.5 font-medium">{item.description}</td><td className="py-1.5 text-center">{item.quantity}</td><td className="py-1.5 text-right">{formatKz(item.estimated_price)}</td><td className="py-1.5 text-right font-medium">{formatKz(item.line_total)}</td></tr>)}
                </tbody></table></div>
              </td></tr>}
            </>))}
          </tbody></table></div>
        </CardContent></Card>
      )}
    </div>
  )
}
