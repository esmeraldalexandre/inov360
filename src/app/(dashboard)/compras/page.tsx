"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/shared/status-badge"
import { EmptyState } from "@/components/shared/empty-state"
import { getPurchaseInvoices } from "@/lib/actions/suppliers"
import { formatKz } from "@/lib/utils/format-currency"
import { exportToPDF, exportToExcel } from "@/lib/utils/export"
import { formatDate } from "@/lib/utils/format-date"
import { Plus, ClipboardList, TrendingDown, Clock, CheckCircle2, Download } from "lucide-react"

interface PurchaseInvoice {
  id: string; number: string; supplier_invoice_number: string | null
  status: string; issue_date: string; due_date: string | null
  subtotal: number; tax_total: number; total: number; amount_paid: number
  supplier: { name: string; nif: string | null } | null
}

export default function ComprasPage() {
  const [invoices, setInvoices] = useState<PurchaseInvoice[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getPurchaseInvoices().then((res) => {
      if (res.data) setInvoices(res.data as unknown as PurchaseInvoice[])
      setLoading(false)
    })
  }, [])

  const totalCompras = invoices.reduce((s, i) => s + i.total, 0)
  const totalPago = invoices.reduce((s, i) => s + i.amount_paid, 0)
  const totalPendente = totalCompras - totalPago

  return (
    <div className="space-y-6">
      <PageHeader title="Facturas de Compra" description="Gestão de compras e fornecedores">
        <Button variant="outline" size="sm" onClick={() => exportToPDF({ title: "Facturas de Compra", headers: ["Número","Fornecedor","Ref.","Data","Total","Estado"], rows: invoices.map(i=>[i.number,i.supplier?.name||"-",i.supplier_invoice_number||"-",formatDate(i.issue_date),formatKz(i.total),i.status]), totals: ["TOTAL","","","",formatKz(totalCompras),""], filename: `Compras_${new Date().toISOString().slice(0,10)}`, orientation: "landscape" })}><Download className="h-3 w-3" /> PDF</Button>
        <Button variant="outline" size="sm" onClick={() => exportToExcel({ title: "Facturas de Compra", headers: ["Número","Fornecedor","Ref. Fornecedor","Data","Total","Pago","Estado"], rows: invoices.map(i=>[i.number,i.supplier?.name||"",i.supplier_invoice_number||"",i.issue_date,i.total,i.amount_paid,i.status]), totals: ["TOTAL","","","",totalCompras,totalPago,""], filename: `Compras_${new Date().toISOString().slice(0,10)}` })}><Download className="h-3 w-3" /> Excel</Button>
        <Button asChild>
          <Link href="/compras/nova">
            <Plus className="h-4 w-4" /> Nova Factura Compra
          </Link>
        </Button>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard title="Total Compras" value={formatKz(totalCompras)} icon={TrendingDown} description="Este período" />
        <StatCard title="Pago" value={formatKz(totalPago)} icon={CheckCircle2} />
        <StatCard title="A Pagar" value={formatKz(totalPendente)} icon={Clock} />
      </div>

      {!loading && invoices.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="Sem facturas de compra"
          description="Registe as facturas dos seus fornecedores para controlar custos e IVA dedutível."
          actionLabel="Registar Factura"
          onAction={() => window.location.href = "/compras/nova"}
        />
      ) : (
        <Card>
          <CardHeader><CardTitle className="text-base">Facturas de Compra</CardTitle></CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left">
                    <th className="pb-3 font-medium text-muted-foreground">Número</th>
                    <th className="pb-3 font-medium text-muted-foreground">Fornecedor</th>
                    <th className="pb-3 font-medium text-muted-foreground">Ref. Fornecedor</th>
                    <th className="pb-3 font-medium text-muted-foreground">Data</th>
                    <th className="pb-3 font-medium text-muted-foreground text-right">Total</th>
                    <th className="pb-3 font-medium text-muted-foreground text-center">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((inv) => (
                    <tr key={inv.id} className="border-b last:border-0 hover:bg-muted/50">
                      <td className="py-3 font-medium text-primary">{inv.number}</td>
                      <td className="py-3">{inv.supplier?.name || "-"}</td>
                      <td className="py-3 text-muted-foreground text-xs">{inv.supplier_invoice_number || "-"}</td>
                      <td className="py-3 text-muted-foreground">{formatDate(inv.issue_date)}</td>
                      <td className="py-3 text-right font-medium">{formatKz(inv.total)}</td>
                      <td className="py-3 text-center"><StatusBadge status={inv.status} /></td>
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
