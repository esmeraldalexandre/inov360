"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { getApprovalRequests, createApprovalRequest, approveRequest, rejectRequest } from "@/lib/actions/approvals"
import { formatKz } from "@/lib/utils/format-currency"
import { formatDate } from "@/lib/utils/format-date"
import { Search, Plus, CreditCard, FileText, ShoppingCart, ChevronDown, Loader2, Check, X } from "lucide-react"

const CATEGORY_LABELS = { payment: "Aplicação de Pagamento", credit_note: "Nota de Crédito", purchase_small: "Compras até 5M Kz", purchase_large: "Compras acima 5M Kz", expense: "Despesa", other: "Outro" } as Record<string, string>

interface ApprovalRow { id: string; reference: string | null; category: string; status: string; client_name: string | null; project: string | null; supplier_name: string | null; supplier_nif: string | null; invoice_number: string | null; amount: number; currency: string; invoice_date: string | null; cost_center: string | null; requested_by_name: string | null; created_at: string }

function fmt(v: number) { return new Intl.NumberFormat("pt-AO", { minimumFractionDigits: 2 }).format(v) }

export default function AprovacoesPage() {
  const [tab, setTab] = useState("minhas")
  const [gestorView, setGestorView] = useState("rever")
  const [gestorMenu, setGestorMenu] = useState(false)
  const [requests, setRequests] = useState<ApprovalRow[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState("")

  useEffect(() => { load() }, [])
  async function load() { const r = await getApprovalRequests(); if (r.data) setRequests(r.data as ApprovalRow[]); setLoading(false) }

  async function handleSubmit(fd: FormData) {
    setSaving(true); setError(null)
    const r = await createApprovalRequest(fd)
    if (r.error) { setError(r.error); setSaving(false) } else { setShowForm(false); setSaving(false); await load() }
  }
  async function doApprove(id: string) { await approveRequest(id); await load() }
  async function doReject(id: string) { const r = prompt("Motivo:"); if (r !== null) { await rejectRequest(id, r); await load() } }

  const pending = requests.filter(r => r.status === "pending")
  const cats = [
    { key: "payment", title: "Aplicação de Pagamentos", icon: CreditCard, n: pending.filter(r => r.category === "payment").length, cl: "border-l-blue-500" },
    { key: "credit_note", title: "Nota de Crédito", icon: FileText, n: pending.filter(r => r.category === "credit_note").length, cl: "border-l-teal-500" },
    { key: "purchase_small", title: "Compras até 5M Kz", icon: ShoppingCart, n: pending.filter(r => r.category === "purchase_small").length, cl: "border-l-orange-500" },
    { key: "purchase_large", title: "Compras acima 5M Kz", icon: ShoppingCart, n: pending.filter(r => r.category === "purchase_large").length, cl: "border-l-red-500" },
  ]
  const filtered = requests.filter(r => !search || (r.reference||"").toLowerCase().includes(search.toLowerCase()) || (r.client_name||"").toLowerCase().includes(search.toLowerCase()) || (r.supplier_name||"").toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-1 border-b pb-2">
        <h1 className="text-lg font-semibold mr-4">Aprovações</h1>
        <button onClick={() => { setTab("minhas"); setShowForm(false) }} className={"px-3 py-1.5 rounded-md text-sm cursor-pointer " + (tab === "minhas" ? "bg-muted font-medium" : "hover:bg-muted/50 text-muted-foreground")}>As Minhas Aprovações</button>
        <div className="relative">
          <button onClick={() => setGestorMenu(!gestorMenu)} className={"px-3 py-1.5 rounded-md text-sm flex items-center gap-1 cursor-pointer " + (tab === "gestor" ? "bg-muted font-medium border" : "hover:bg-muted/50 text-muted-foreground")}>Gestor <ChevronDown className="h-3 w-3" /></button>
          {gestorMenu && <div className="absolute left-0 top-full mt-1 w-48 rounded-md border bg-popover p-1 shadow-lg z-50">
            <button onClick={() => { setTab("gestor"); setGestorView("rever"); setGestorMenu(false) }} className="flex w-full px-3 py-2 text-sm hover:bg-accent rounded-sm cursor-pointer">Para Rever</button>
            <button onClick={() => { setTab("gestor"); setGestorView("todas"); setGestorMenu(false) }} className="flex w-full px-3 py-2 text-sm hover:bg-accent rounded-sm cursor-pointer">Todas</button>
          </div>}
        </div>
        <button onClick={() => { setTab("config"); setShowForm(false) }} className={"px-3 py-1.5 rounded-md text-sm cursor-pointer " + (tab === "config" ? "bg-muted font-medium" : "hover:bg-muted/50 text-muted-foreground")}>Configuração</button>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex gap-3"><Button size="sm" onClick={() => setShowForm(!showForm)}><Plus className="h-3 w-3" /> Novo Pedido</Button><span className="text-sm text-muted-foreground">Painel</span></div>
        <div className="relative w-72"><Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" /><Input placeholder="Procurar..." className="pl-9 h-9" value={search} onChange={e => setSearch(e.target.value)} /></div>
      </div>

      {showForm && <Card className="border-primary/20"><CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex gap-2"><Button size="sm" variant="outline" type="button">Anexar Documento</Button></div>
          <div className="flex items-center gap-0.5 text-xs">
            <span className="px-3 py-1 bg-primary text-primary-foreground rounded-l-full font-medium">Por Submeter</span>
            <span className="px-3 py-1 bg-muted text-muted-foreground">Submetido</span>
            <span className="px-3 py-1 bg-muted text-muted-foreground">Aprovado</span>
            <span className="px-3 py-1 bg-muted text-muted-foreground rounded-r-full">Recusado</span>
          </div>
        </div>
        {error && <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive mb-4">{error}</div>}
        <form action={handleSubmit}>
          <div className="mb-5"><label className="text-sm font-medium mb-1 block">Assunto da Aprovação</label><Input name="reference" placeholder="ex.: despesas viagem" className="text-lg h-12" /></div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-10 gap-y-3 mb-5">
            <div className="space-y-3">
              <div><label className="text-sm font-medium mb-1 block">Categoria *</label><select name="category" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" required><option value="payment">Pagamento</option><option value="credit_note">Nota de Crédito</option></select></div>
              <div><label className="text-sm font-medium mb-1 block">Centro de Custos</label><Input name="cost_center" /></div>
              <div><label className="text-sm font-medium mb-1 block">Projecto</label><Input name="project" /></div>
              <div><label className="text-sm font-medium mb-1 block">Data da Fatura</label><Input name="invoice_date" type="date" /></div>
              <div><label className="text-sm font-medium mb-1 block">Cliente</label><Input name="client_name" /></div>
              <div><label className="text-sm font-medium mb-1 block">Fornecedor</label><Input name="supplier_name" /></div>
              <div><label className="text-sm font-medium mb-1 block">NIF Fornecedor</label><Input name="supplier_nif" /></div>
              <div><label className="text-sm font-medium mb-1 block">Orçamento</label><Input name="budget" /></div>
            </div>
            <div className="space-y-3">
              <h4 className="font-semibold text-sm border-b pb-2">FACTURA</h4>
              <div><label className="text-sm font-medium mb-1 block">Valor (Kz) *</label><Input name="amount" type="number" step="0.01" required /></div>
              <div><label className="text-sm font-medium mb-1 block">Moeda</label><select name="currency" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"><option value="AOA">AOA</option><option value="USD">USD</option><option value="EUR">EUR</option></select></div>
              <div><label className="text-sm font-medium mb-1 block">IVA</label><Input name="iva" type="number" step="0.01" /></div>
              <div><label className="text-sm font-medium mb-1 block">Retenção</label><Input name="retention" type="number" step="0.01" /></div>
              <div><label className="text-sm font-medium mb-1 block">Nº Fatura</label><Input name="invoice_number" /></div>
              <div><label className="text-sm font-medium mb-1 block">Tipo Fatura</label><select name="invoice_type" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"><option value="">Seleccionar</option><option value="factura">Factura</option><option value="proforma">Proforma</option><option value="nota_credito">Nota de Crédito</option></select></div>
              <div><label className="text-sm font-medium mb-1 block">Banco</label><Input name="bank" /></div>
              <div className="pt-3 border-t"><label className="text-sm font-medium mb-1 block">Anexos</label><input type="file" multiple className="text-sm file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-primary file:text-primary-foreground file:cursor-pointer" /></div>
            </div>
          </div>
          <div className="mb-3"><label className="text-sm font-medium mb-1 block">Descrição</label><textarea name="description" rows={3} className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm" /></div>
          <div className="mb-4"><label className="text-sm font-medium mb-1 block">Notas</label><textarea name="notes" rows={2} className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm" /></div>
          <div className="flex gap-3"><Button type="submit" disabled={saving}>{saving && <Loader2 className="h-4 w-4 animate-spin" />}{saving ? "A submeter..." : "Submeter Pedido"}</Button><Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancelar</Button></div>
        </form>
      </CardContent></Card>}

      {(tab === "minhas" || (tab === "gestor" && gestorView === "rever")) && !showForm && <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cats.map(c => <Card key={c.key} className={"border-l-4 " + c.cl + " hover:shadow-md transition-shadow cursor-pointer"}><CardContent className="p-5"><div className="flex items-start gap-3"><div className="flex h-12 w-12 items-center justify-center rounded-lg bg-muted shrink-0"><c.icon className="h-6 w-6 text-muted-foreground" /></div><div className="flex-1"><h3 className="text-sm font-semibold">{c.title}</h3><div className="flex items-center gap-3 mt-3"><Button size="sm" className="text-xs h-7" onClick={() => setShowForm(true)}>Novo Pedido</Button><span className="text-xs text-muted-foreground">Para Rever: <strong>{c.n}</strong></span></div></div></div></CardContent></Card>)}
      </div>}

      {tab === "gestor" && gestorView === "todas" && <Card><CardContent className="p-0">
        <div className="flex items-center justify-between px-4 py-3 border-b bg-muted/30"><div className="flex gap-2"><Button size="sm" variant="outline" onClick={() => setShowForm(true)}><Plus className="h-3 w-3" /> Novo</Button><span className="text-sm font-medium">Todas as Aprovações</span></div><span className="text-xs text-muted-foreground">1-{filtered.length} / {filtered.length}</span></div>
        <div className="overflow-x-auto"><table className="w-full text-[13px]"><thead><tr className="border-b bg-muted/20 text-left">
          <th className="p-3 font-medium text-muted-foreground w-8"><input type="checkbox" className="rounded" /></th>
          <th className="p-3 font-medium text-muted-foreground">Ref.</th><th className="p-3 font-medium text-muted-foreground">Cliente</th><th className="p-3 font-medium text-muted-foreground">Projecto</th><th className="p-3 font-medium text-muted-foreground">Fornecedor</th><th className="p-3 font-medium text-muted-foreground">NIF</th><th className="p-3 font-medium text-muted-foreground">Nº Fact</th><th className="p-3 font-medium text-muted-foreground text-right">Valor</th><th className="p-3 font-medium text-muted-foreground">Moeda</th><th className="p-3 font-medium text-muted-foreground">Criado</th><th className="p-3 font-medium text-muted-foreground">Data Fact</th><th className="p-3 font-medium text-muted-foreground">Requisitante</th><th className="p-3 font-medium text-muted-foreground">Categoria</th><th className="p-3 font-medium text-muted-foreground text-center">Acções</th>
        </tr></thead><tbody>
          {filtered.map(r => <tr key={r.id} className="border-b last:border-0 hover:bg-muted/30">
            <td className="p-3"><input type="checkbox" className="rounded" /></td>
            <td className="p-3 font-medium">{r.reference || "-"}</td><td className="p-3">{r.client_name || "-"}</td><td className="p-3 text-muted-foreground">{r.project || "-"}</td><td className="p-3">{r.supplier_name || "-"}</td><td className="p-3 text-muted-foreground font-mono text-xs">{r.supplier_nif || "-"}</td><td className="p-3 text-muted-foreground">{r.invoice_number || "-"}</td><td className="p-3 text-right font-medium">{fmt(r.amount)}</td><td className="p-3 text-muted-foreground">{r.currency}</td><td className="p-3 text-muted-foreground text-xs">{formatDate(r.created_at)}</td><td className="p-3 text-muted-foreground text-xs">{r.invoice_date ? formatDate(r.invoice_date) : "-"}</td>
            <td className="p-3">{r.requested_by_name && <div className="flex items-center gap-1.5"><div className="h-6 w-6 rounded-full bg-primary text-[9px] text-primary-foreground flex items-center justify-center font-semibold shrink-0">{r.requested_by_name.charAt(0)}</div><span className="text-xs">{r.requested_by_name}</span></div>}</td>
            <td className="p-3 text-xs">{CATEGORY_LABELS[r.category] || r.category}</td>
            <td className="p-3 text-center">{r.status === "pending" ? <div className="flex items-center justify-center gap-1"><Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-green-600" onClick={() => doApprove(r.id)}><Check className="h-4 w-4" /></Button><Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-red-600" onClick={() => doReject(r.id)}><X className="h-4 w-4" /></Button></div> : <Badge variant={r.status === "approved" ? "success" : "destructive"} className="text-[10px]">{r.status === "approved" ? "Aprovado" : "Rejeitado"}</Badge>}</td>
          </tr>)}
          {filtered.length === 0 && <tr><td colSpan={14} className="p-8 text-center text-sm text-muted-foreground">Sem aprovações. Clique Novo Pedido.</td></tr>}
        </tbody></table></div>
      </CardContent></Card>}

      {tab === "config" && <Card><CardContent className="p-6"><h3 className="font-semibold mb-4">Configuração</h3><div className="space-y-3">
        <div className="flex items-center justify-between p-4 rounded-lg border"><div><p className="font-medium">Aprovação obrigatória para pagamentos</p><p className="text-sm text-muted-foreground">Todos os pagamentos requerem aprovação</p></div><Badge variant="success">Activo</Badge></div>
        <div className="flex items-center justify-between p-4 rounded-lg border"><div><p className="font-medium">Limite compras sem aprovação</p><p className="text-sm text-muted-foreground">Compras abaixo deste valor não requerem aprovação</p></div><span className="font-medium">5.000.000 Kz</span></div>
        <div className="flex items-center justify-between p-4 rounded-lg border"><div><p className="font-medium">Notas de crédito requerem aprovação</p></div><Badge variant="success">Activo</Badge></div>
      </div></CardContent></Card>}
    </div>
  )
}
