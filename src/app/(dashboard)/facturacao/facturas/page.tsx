"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { StatusBadge } from "@/components/shared/status-badge"
import { EmptyState } from "@/components/shared/empty-state"
import { getInvoices } from "@/lib/actions/invoices"
import { formatKz } from "@/lib/utils/format-currency"
import { exportToPDF, exportToExcel } from "@/lib/utils/export"
import { Plus, Search, Download, FileText, Eye, ChevronLeft, ChevronRight } from "lucide-react"

type StatusFilter = "all" | "draft" | "sent" | "paid" | "partially_paid" | "overdue" | "cancelled"
type TypeFilter = "all" | "invoice" | "proforma"

interface InvoiceRow {
  id: string; number: string | null; type: string; status: string
  issue_date: string; due_date: string | null
  subtotal: number; tax_total: number; total: number; amount_paid: number
  agt_atcud: string | null
  customer: { name: string; nif: string | null } | null
}

export default function FacturasPage() {
  const [invoices, setInvoices] = useState<InvoiceRow[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all")
  const [page, setPage] = useState(1)
  const perPage = 20

  useEffect(() => {
    getInvoices().then((res) => {
      if (res.data) setInvoices(res.data as unknown as InvoiceRow[])
      setLoading(false)
    })
  }, [])

  const filtered = invoices.filter((inv) => {
    const matchSearch = search === "" ||
      (inv.number || "").toLowerCase().includes(search.toLowerCase()) ||
      (inv.customer?.name || "").toLowerCase().includes(search.toLowerCase()) ||
      (inv.customer?.nif || "").includes(search)
    const matchStatus = statusFilter === "all" || inv.status === statusFilter
    const matchType = typeFilter === "all" || inv.type === typeFilter
    return matchSearch && matchStatus && matchType
  })

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage))
  const paginated = filtered.slice((page - 1) * perPage, page * perPage)

  const formatDate = (d: string) => new Date(d).toLocaleDateString("pt-AO", { day: "2-digit", month: "2-digit", year: "numeric" })

  const TYPE_LABELS: Record<string, string> = {
    invoice: "Factura",
    proforma: "Proforma",
    credit_note: "Nota Crédito",
    debit_note: "Nota Débito",
    receipt: "Recibo",
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <PageHeader title="Facturas" description="Todas as facturas emitidas — incluindo rascunhos e proformas">
        <Button variant="outline" size="sm" onClick={() => exportToPDF({
          title: "Lista de Facturas",
          subtitle: `Total: ${filtered.length} documentos`,
          headers: ["Número", "Cliente", "Data", "IVA", "Total", "Estado"],
          rows: filtered.map(inv => [inv.number || "-", inv.customer?.name || "-", new Date(inv.issue_date).toLocaleDateString("pt-AO"), formatKz(inv.tax_total), formatKz(inv.total), inv.status]),
          filename: `Facturas_${new Date().toISOString().slice(0,10)}`,
          orientation: "landscape",
        })}>
          <Download className="h-3 w-3" /> PDF
        </Button>
        <Button variant="outline" size="sm" onClick={() => exportToExcel({
          title: "Lista de Facturas",
          headers: ["Número", "Cliente", "NIF", "Data", "Vencimento", "Subtotal", "IVA", "Total", "Estado"],
          rows: filtered.map(inv => [inv.number || "-", inv.customer?.name || "-", inv.customer?.nif || "-", inv.issue_date, inv.due_date || "-", inv.subtotal, inv.tax_total, inv.total, inv.status]),
          filename: `Facturas_${new Date().toISOString().slice(0,10)}`,
        })}>
          <Download className="h-3 w-3" /> Excel
        </Button>
        <Button size="sm" asChild>
          <Link href="/facturacao/facturas/nova">
            <Plus className="h-3 w-3" /> Nova Factura
          </Link>
        </Button>
      </PageHeader>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Pesquisar nº, cliente, NIF..." className="pl-9 h-9" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => { setTypeFilter(e.target.value as TypeFilter); setPage(1) }}
          className="h-9 rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="all">Todos os tipos</option>
          <option value="invoice">Facturas</option>
          <option value="proforma">Proformas</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value as StatusFilter); setPage(1) }}
          className="h-9 rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="all">Todos os estados</option>
          <option value="draft">Rascunho</option>
          <option value="sent">Enviada</option>
          <option value="paid">Paga</option>
          <option value="partially_paid">Parcialmente Paga</option>
          <option value="overdue">Vencida</option>
          <option value="cancelled">Cancelada</option>
        </select>
      </div>

      {/* Table */}
      {!loading && invoices.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="Sem facturas"
          description="Crie a sua primeira factura ou proforma."
          actionLabel="Nova Factura"
          onAction={() => window.location.href = "/facturacao/facturas/nova"}
        />
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left bg-muted/30">
                    <th className="p-3 font-medium text-muted-foreground">Número</th>
                    <th className="p-3 font-medium text-muted-foreground">Tipo</th>
                    <th className="p-3 font-medium text-muted-foreground">Cliente</th>
                    <th className="p-3 font-medium text-muted-foreground">Data Emissão</th>
                    <th className="p-3 font-medium text-muted-foreground">Vencimento</th>
                    <th className="p-3 font-medium text-muted-foreground">ATCUD</th>
                    <th className="p-3 font-medium text-muted-foreground text-right">IVA</th>
                    <th className="p-3 font-medium text-muted-foreground text-right">Total</th>
                    <th className="p-3 font-medium text-muted-foreground text-center">Estado</th>
                    <th className="p-3 font-medium text-muted-foreground text-center">Acções</th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((inv) => (
                    <tr key={inv.id} className="border-b last:border-0 hover:bg-muted/50">
                      <td className="p-3">
                        <Link href={`/facturacao/facturas/${inv.id}`} className="font-medium text-primary hover:underline">
                          {inv.number || "(Rascunho)"}
                        </Link>
                      </td>
                      <td className="p-3">
                        <span className="text-xs bg-muted px-1.5 py-0.5 rounded font-medium">
                          {TYPE_LABELS[inv.type] || inv.type}
                        </span>
                      </td>
                      <td className="p-3">
                        <div>
                          <p className="font-medium">{inv.customer?.name || "-"}</p>
                          {inv.customer?.nif && <p className="text-xs text-muted-foreground">NIF: {inv.customer.nif}</p>}
                        </div>
                      </td>
                      <td className="p-3 text-muted-foreground">{formatDate(inv.issue_date)}</td>
                      <td className="p-3 text-muted-foreground">{inv.due_date ? formatDate(inv.due_date) : "-"}</td>
                      <td className="p-3 text-xs font-mono text-muted-foreground">{inv.agt_atcud ? inv.agt_atcud.substring(0, 15) + "..." : "-"}</td>
                      <td className="p-3 text-right text-muted-foreground">{formatKz(inv.tax_total)}</td>
                      <td className="p-3 text-right font-medium">{formatKz(inv.total)}</td>
                      <td className="p-3 text-center"><StatusBadge status={inv.status} /></td>
                      <td className="p-3 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <Button variant="ghost" size="sm" className="h-7 w-7 p-0" asChild>
                            <Link href={`/facturacao/facturas/${inv.id}`}><Eye className="h-3.5 w-3.5" /></Link>
                          </Button>
                          <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                            <Download className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination - 20 per page */}
            <div className="flex items-center justify-between px-4 py-3 border-t">
              <p className="text-xs text-muted-foreground">
                A mostrar {(page - 1) * perPage + 1}-{Math.min(page * perPage, filtered.length)} de {filtered.length} documento(s)
              </p>
              <div className="flex items-center gap-1">
                <Button variant="outline" size="sm" className="h-7" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                  <ChevronLeft className="h-3 w-3" /> Anterior
                </Button>
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                  const p = i + 1
                  return (
                    <Button key={p} variant={p === page ? "default" : "outline"} size="sm" className="h-7 w-7 p-0" onClick={() => setPage(p)}>
                      {p}
                    </Button>
                  )
                })}
                <Button variant="outline" size="sm" className="h-7" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
                  Seguinte <ChevronRight className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
