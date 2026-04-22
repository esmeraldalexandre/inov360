"use client"

import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { StatusBadge } from "@/components/shared/status-badge"
import {
  FileText,
  Users,
  TrendingUp,
  Wallet,
  Landmark,
  Target,
  ArrowUpRight,
} from "lucide-react"

const recentInvoices = [
  { number: "FT 2026/00045", client: "Sonangol EP", amount: "1.250.000,00 Kz", status: "paid", date: "08/04/2026" },
  { number: "FT 2026/00044", client: "TAAG Airlines", amount: "890.000,00 Kz", status: "sent", date: "07/04/2026" },
  { number: "FT 2026/00043", client: "Unitel SA", amount: "2.100.000,00 Kz", status: "overdue", date: "01/04/2026" },
  { number: "FT 2026/00042", client: "BAI - Banco", amount: "450.000,00 Kz", status: "paid", date: "28/03/2026" },
  { number: "FT 2026/00041", client: "Kero Hipermercados", amount: "675.000,00 Kz", status: "partially_paid", date: "25/03/2026" },
]

const activities = [
  { action: "Nova factura criada", detail: "FT 2026/00045 - Sonangol EP", time: "Há 2 horas" },
  { action: "Pagamento recebido", detail: "450.000,00 Kz - BAI Banco", time: "Há 5 horas" },
  { action: "Lead qualificado", detail: "Total Energies Angola", time: "Ontem" },
  { action: "Funcionário adicionado", detail: "Maria Santos - Dept. Financeiro", time: "Ontem" },
]

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" description="Visão geral da sua empresa" />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
        <StatCard title="Receita Mensal" value="12.5M Kz" icon={TrendingUp} trend={{ value: 12, label: "vs mês anterior" }} />
        <StatCard title="Facturas Emitidas" value="45" icon={FileText} trend={{ value: 8, label: "vs mês anterior" }} />
        <StatCard title="Clientes Activos" value="156" icon={Users} description="+5 novos" />
        <StatCard title="A Receber" value="3.2M Kz" icon={Wallet} description="15 pendentes" />
        <StatCard title="Saldo Bancário" value="8.7M Kz" icon={Landmark} description="3 contas" />
        <StatCard title="Oportunidades" value="12" icon={Target} description="4.2M Kz pipeline" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-semibold">Facturas Recentes</CardTitle>
            <Badge variant="outline" className="font-normal cursor-pointer">
              <ArrowUpRight className="h-3 w-3 mr-1" /> Ver todas
            </Badge>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentInvoices.map((inv) => (
                <div key={inv.number} className="flex items-center justify-between py-2 border-b last:border-0">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{inv.number}</p>
                    <p className="text-xs text-muted-foreground">{inv.client}</p>
                  </div>
                  <div className="text-right mx-4">
                    <p className="text-sm font-medium">{inv.amount}</p>
                    <p className="text-xs text-muted-foreground">{inv.date}</p>
                  </div>
                  <StatusBadge status={inv.status} />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Actividade Recente</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {activities.map((act, i) => (
                <div key={i} className="flex gap-3">
                  <div className="flex h-2 w-2 mt-2 rounded-full bg-primary shrink-0" />
                  <div>
                    <p className="text-sm font-medium">{act.action}</p>
                    <p className="text-xs text-muted-foreground">{act.detail}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{act.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
