"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { StatCard } from "@/components/shared/stat-card"
import { EmptyState } from "@/components/shared/empty-state"
import { createClient } from "@/lib/supabase/client"
import { formatKz } from "@/lib/utils/format-currency"
import { Plus, Search, Users, Clock, CheckCircle2, AlertTriangle, Eye, Download } from "lucide-react"
import { exportToPDF, exportToExcel } from "@/lib/utils/export"

interface ClientRow {
  id: string
  name: string
  nif: string | null
  email: string | null
  phone: string | null
  type: string
  payment_terms: number
  credit_limit: number
  total_faturado: number
  total_pago: number
  total_pendente: number
}

export default function ClientesPage() {
  const [clients, setClients] = useState<ClientRow[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState("")

  useEffect(() => {
    async function load() {
      const supabase = createClient()

      // Get customers
      const { data: customers } = await supabase
        .from("customers")
        .select("*")
        .order("name")

      if (!customers) { setLoading(false); return }

      // Get invoice totals per customer
      const { data: invoices } = await supabase
        .from("invoices")
        .select("customer_id, total, amount_paid, status")
        .neq("status", "cancelled")
        .neq("status", "draft")

      const invoiceMap: Record<string, { faturado: number; pago: number }> = {}
      if (invoices) {
        for (const inv of invoices) {
          if (!inv.customer_id) continue
          if (!invoiceMap[inv.customer_id]) invoiceMap[inv.customer_id] = { faturado: 0, pago: 0 }
          invoiceMap[inv.customer_id].faturado += inv.total || 0
          invoiceMap[inv.customer_id].pago += inv.amount_paid || 0
        }
      }

      const rows: ClientRow[] = customers.map((c) => {
        const totals = invoiceMap[c.id] || { faturado: 0, pago: 0 }
        return {
          id: c.id,
          name: c.name,
          nif: c.nif,
          email: c.email,
          phone: c.phone,
          type: c.type,
          payment_terms: c.payment_terms,
          credit_limit: c.credit_limit,
          total_faturado: totals.faturado,
          total_pago: totals.pago,
          total_pendente: totals.faturado - totals.pago,
        }
      })

      setClients(rows)
      setLoading(false)
    }
    load()
  }, [])

  const filtered = clients.filter((c) =>
    c.name.toLowerCase().includes(filter.toLowerCase()) ||
    (c.nif || "").includes(filter) ||
    (c.email || "").toLowerCase().includes(filter.toLowerCase())
  )

  const totalPendente = clients.reduce((s, c) => s + c.total_pendente, 0)
  const totalPago = clients.reduce((s, c) => s + c.total_pago, 0)
  const clientesComPendentes = clients.filter((c) => c.total_pendente > 0).length

  return (
    <div className="space-y-4">
      {/* Header */}
      <PageHeader title="Clientes" description="Gestão de clientes — conta corrente, pendentes e pagos">
        <Button variant="outline" size="sm" onClick={() => exportToPDF({ title: "Lista de Clientes", headers: ["Nome","NIF","Email","Tipo","Pendente","Pago"], rows: clients.map(c=>[c.name,c.nif||"-",c.email||"-",c.type==="company"?"Empresa":"Particular",formatKz(c.total_pendente),formatKz(c.total_pago)]), totals: ["TOTAL","","","",formatKz(totalPendente),formatKz(totalPago)], filename: `Clientes_${new Date().toISOString().slice(0,10)}`, orientation: "landscape" })}><Download className="h-3 w-3" /> PDF</Button>
        <Button variant="outline" size="sm" onClick={() => exportToExcel({ title: "Lista de Clientes", headers: ["Nome","NIF","Email","Telefone","Tipo","Pendente","Pago"], rows: clients.map(c=>[c.name,c.nif||"",c.email||"",c.phone||"",c.type,c.total_pendente,c.total_pago]), totals: ["TOTAL","","","","",totalPendente,totalPago], filename: `Clientes_${new Date().toISOString().slice(0,10)}` })}><Download className="h-3 w-3" /> Excel</Button>
        <Button size="sm" asChild>
          <Link href="/facturacao/clientes/novo"><Plus className="h-3 w-3" /> Novo Cliente</Link>
        </Button>
      </PageHeader>

      {/* KPIs */}
      {clients.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Total Clientes" value={String(clients.length)} icon={Users} />
          <StatCard title="Total Pago" value={formatKz(totalPago)} icon={CheckCircle2} />
          <StatCard title="Total Pendente" value={formatKz(totalPendente)} icon={Clock} description={`${clientesComPendentes} cliente(s)`} />
          <StatCard title="Com Pendentes" value={String(clientesComPendentes)} icon={AlertTriangle} />
        </div>
      )}

      {/* Search */}
      <div className="flex items-center justify-between">
        <div className="relative w-80">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Pesquisar por nome, NIF, email..." className="pl-9 h-9" value={filter} onChange={(e) => setFilter(e.target.value)} />
        </div>
        <span className="text-xs text-muted-foreground">{filtered.length} cliente(s)</span>
      </div>

      {/* Table */}
      {!loading && clients.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Sem clientes registados"
          description="Adicione o seu primeiro cliente para começar a facturar."
          actionLabel="Novo Cliente"
          onAction={() => window.location.href = "/facturacao/clientes/novo"}
        />
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left bg-muted/30">
                    <th className="p-3 font-medium text-muted-foreground">Cliente</th>
                    <th className="p-3 font-medium text-muted-foreground">NIF</th>
                    <th className="p-3 font-medium text-muted-foreground">Contacto</th>
                    <th className="p-3 font-medium text-muted-foreground text-center">Tipo</th>
                    <th className="p-3 font-medium text-muted-foreground text-right text-red-600">Pendente</th>
                    <th className="p-3 font-medium text-muted-foreground text-right text-green-600">Pago</th>
                    <th className="p-3 font-medium text-muted-foreground text-center">Conta Corrente</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((c) => (
                    <tr key={c.id} className="border-b last:border-0 hover:bg-muted/50">
                      <td className="p-3">
                        <p className="font-medium">{c.name}</p>
                        {c.email && <p className="text-xs text-muted-foreground">{c.email}</p>}
                      </td>
                      <td className="p-3 font-mono text-xs text-muted-foreground">{c.nif || "-"}</td>
                      <td className="p-3 text-muted-foreground text-xs">{c.phone || "-"}</td>
                      <td className="p-3 text-center">
                        <Badge variant={c.type === "company" ? "default" : "secondary"} className="text-xs">
                          {c.type === "company" ? "Empresa" : "Particular"}
                        </Badge>
                      </td>
                      <td className="p-3 text-right">
                        {c.total_pendente > 0 ? (
                          <span className="font-semibold text-red-600">-{formatKz(c.total_pendente)}</span>
                        ) : (
                          <span className="text-muted-foreground">0,00 Kz</span>
                        )}
                      </td>
                      <td className="p-3 text-right">
                        {c.total_pago > 0 ? (
                          <span className="font-semibold text-green-600">+{formatKz(c.total_pago)}</span>
                        ) : (
                          <span className="text-muted-foreground">0,00 Kz</span>
                        )}
                      </td>
                      <td className="p-3 text-center">
                        <Button variant="outline" size="sm" asChild className="h-7 text-xs">
                          <Link href={`/facturacao/clientes/${c.id}`}>
                            <Eye className="h-3 w-3 mr-1" /> Ver Extrato
                          </Link>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
                {filtered.length > 0 && (
                  <tfoot>
                    <tr className="border-t-2 bg-muted/20 font-semibold">
                      <td colSpan={4} className="p-3">Totais</td>
                      <td className="p-3 text-right text-red-600">-{formatKz(filtered.reduce((s, c) => s + c.total_pendente, 0))}</td>
                      <td className="p-3 text-right text-green-600">+{formatKz(filtered.reduce((s, c) => s + c.total_pago, 0))}</td>
                      <td></td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
