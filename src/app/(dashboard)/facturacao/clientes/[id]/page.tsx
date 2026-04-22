"use client"

import { useEffect, useState, useCallback } from "react"
import { useParams } from "next/navigation"
import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { StatusBadge } from "@/components/shared/status-badge"
import { createClient } from "@/lib/supabase/client"
import { formatKz } from "@/lib/utils/format-currency"
import { formatDate } from "@/lib/utils/format-date"
import { Users, FileText, TrendingUp, AlertTriangle, Clock, Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { exportToPDF, exportToExcel } from "@/lib/utils/export"

interface CustomerDetail {
  id: string; name: string; nif: string | null; email: string | null; phone: string | null
  city: string | null; type: string; credit_limit: number; payment_terms: number
}

interface InvoiceRow {
  id: string; number: string; issue_date: string; due_date: string | null
  total: number; amount_paid: number; status: string
}

export default function ClienteExtratoPage() {
  const params = useParams()
  const id = params.id as string
  const [customer, setCustomer] = useState<CustomerDetail | null>(null)
  const [invoices, setInvoices] = useState<InvoiceRow[]>([])
  const [loading, setLoading] = useState(true)

  const loadData = useCallback(async () => {
    const supabase = createClient()
    const [custRes, invRes] = await Promise.all([
      supabase.from("customers").select("*").eq("id", id).single(),
      supabase.from("invoices").select("id, number, issue_date, due_date, total, amount_paid, status").eq("customer_id", id).order("issue_date", { ascending: false }),
    ])
    if (custRes.data) setCustomer(custRes.data)
    if (invRes.data) setInvoices(invRes.data)
    setLoading(false)
  }, [id])

  useEffect(() => { loadData() }, [loadData])

  if (loading || !customer) {
    return <div className="space-y-6"><PageHeader title="Cliente" description="A carregar..." /></div>
  }

  const totalFaturado = invoices.reduce((s, i) => s + i.total, 0)
  const totalPago = invoices.reduce((s, i) => s + i.amount_paid, 0)
  const totalPendente = totalFaturado - totalPago
  const fatVencidas = invoices.filter((i) => i.status === "overdue")
  const totalVencido = fatVencidas.reduce((s, i) => s + (i.total - i.amount_paid), 0)

  return (
    <div className="space-y-6">
      <PageHeader title={customer.name} description={`NIF: ${customer.nif || "N/A"} | ${customer.email || ""} | ${customer.phone || ""}`}>
        <Button variant="outline" size="sm" onClick={() => { let s=0; exportToPDF({ title: `Extrato Conta Corrente — ${customer.name}`, subtitle: `NIF: ${customer.nif||"N/A"}`, headers: ["Data","Documento","Vencimento","Débito","Crédito","Saldo"], rows: invoices.map(inv=>{const d=inv.total;const c=inv.amount_paid;s+=d-c;return[formatDate(inv.issue_date),inv.number||"-",inv.due_date?formatDate(inv.due_date):"-","-"+formatKz(d),c>0?"+"+formatKz(c):"-",formatKz(s)]}), totals: ["TOTAIS","","","-"+formatKz(totalFaturado),"+"+formatKz(totalPago),formatKz(totalPendente)], filename: `Extrato_${customer.name.replace(/\s/g,"_")}_${new Date().toISOString().slice(0,10)}`, orientation: "landscape" }) }}><Download className="h-3 w-3" /> PDF</Button>
        <Button variant="outline" size="sm" onClick={() => { let s=0; exportToExcel({ title: `Extrato Conta Corrente — ${customer.name}`, headers: ["Data","Documento","Vencimento","Débito","Crédito","Saldo","Estado"], rows: invoices.map(inv=>{const d=inv.total;const c=inv.amount_paid;s+=d-c;return[inv.issue_date,inv.number||"",inv.due_date||"",-d,c,s,inv.status]}), totals: ["TOTAIS","","",-totalFaturado,totalPago,totalPendente,""], filename: `Extrato_${customer.name.replace(/\s/g,"_")}_${new Date().toISOString().slice(0,10)}` }) }}><Download className="h-3 w-3" /> Excel</Button>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Facturado" value={formatKz(totalFaturado)} icon={FileText} />
        <StatCard title="Total Pago" value={formatKz(totalPago)} icon={TrendingUp} />
        <StatCard title="Saldo Pendente" value={formatKz(totalPendente)} icon={Clock} description={`${invoices.filter((i) => ["sent", "partially_paid"].includes(i.status)).length} facturas`} />
        <StatCard title="Vencido" value={formatKz(totalVencido)} icon={AlertTriangle} description={`${fatVencidas.length} facturas vencidas`} />
      </div>

      {/* Extrato de Conta Corrente */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Extrato de Conta Corrente</CardTitle>
        </CardHeader>
        <CardContent>
          {invoices.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">Sem movimentos para este cliente.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left">
                    <th className="pb-3 font-medium text-muted-foreground">Data</th>
                    <th className="pb-3 font-medium text-muted-foreground">Documento</th>
                    <th className="pb-3 font-medium text-muted-foreground">Vencimento</th>
                    <th className="pb-3 font-medium text-muted-foreground text-right">Débito</th>
                    <th className="pb-3 font-medium text-muted-foreground text-right">Crédito</th>
                    <th className="pb-3 font-medium text-muted-foreground text-right">Saldo</th>
                    <th className="pb-3 font-medium text-muted-foreground text-center">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {(() => {
                    let saldo = 0
                    return invoices.map((inv) => {
                      const debito = inv.total
                      const credito = inv.amount_paid
                      saldo += debito - credito
                      return (
                        <tr key={inv.id} className="border-b last:border-0 hover:bg-muted/50">
                          <td className="py-3 text-muted-foreground">{formatDate(inv.issue_date)}</td>
                          <td className="py-3 font-medium text-primary">{inv.number || "-"}</td>
                          <td className="py-3 text-muted-foreground">{inv.due_date ? formatDate(inv.due_date) : "-"}</td>
                          <td className="py-3 text-right text-red-600 font-medium">-{formatKz(debito)}</td>
                          <td className="py-3 text-right text-green-600 font-medium">{credito > 0 ? `+${formatKz(credito)}` : "-"}</td>
                          <td className={`py-3 text-right font-semibold ${saldo > 0 ? "text-red-600" : "text-green-600"}`}>
                            {saldo > 0 ? `-${formatKz(saldo)}` : `+${formatKz(Math.abs(saldo))}`}
                          </td>
                          <td className="py-3 text-center"><StatusBadge status={inv.status} /></td>
                        </tr>
                      )
                    })
                  })()}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 font-semibold">
                    <td colSpan={3} className="py-3">Totais</td>
                    <td className="py-3 text-right text-red-600">-{formatKz(totalFaturado)}</td>
                    <td className="py-3 text-right text-green-600">+{formatKz(totalPago)}</td>
                    <td className={`py-3 text-right ${totalPendente > 0 ? "text-red-600" : "text-green-600"}`}>
                      {totalPendente > 0 ? `-${formatKz(totalPendente)}` : `+${formatKz(Math.abs(totalPendente))}`}
                    </td>
                    <td></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Facturas Pendentes */}
      {totalPendente > 0 && (
        <Card className="border-warning/30">
          <CardHeader>
            <CardTitle className="text-base text-warning flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" /> Facturas Pendentes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {invoices.filter((i) => i.status !== "paid" && i.status !== "cancelled" && i.status !== "draft").map((inv) => (
                <div key={inv.id} className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50">
                  <div>
                    <p className="text-sm font-medium">{inv.number}</p>
                    <p className="text-xs text-muted-foreground">Emitida: {formatDate(inv.issue_date)} | Vence: {inv.due_date ? formatDate(inv.due_date) : "N/A"}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold">{formatKz(inv.total - inv.amount_paid)}</p>
                    <StatusBadge status={inv.status} />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
