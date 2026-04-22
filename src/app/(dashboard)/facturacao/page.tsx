import type { Metadata } from "next"
import Link from "next/link"
import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { StatusBadge } from "@/components/shared/status-badge"
import { FileText, Plus, TrendingUp, Clock, AlertTriangle, CheckCircle2 } from "lucide-react"

export const metadata: Metadata = { title: "Facturação" }

const invoices = [
  { number: "FT 2026/00045", client: "Sonangol EP", amount: "1.250.000,00 Kz", status: "paid", date: "08/04/2026" },
  { number: "FT 2026/00044", client: "TAAG Airlines", amount: "890.000,00 Kz", status: "sent", date: "07/04/2026" },
  { number: "FT 2026/00043", client: "Unitel SA", amount: "2.100.000,00 Kz", status: "overdue", date: "01/04/2026" },
  { number: "FT 2026/00042", client: "BAI - Banco", amount: "450.000,00 Kz", status: "paid", date: "28/03/2026" },
  { number: "FT 2026/00041", client: "Kero Hipermercados", amount: "675.000,00 Kz", status: "partially_paid", date: "25/03/2026" },
  { number: "FT 2026/00040", client: "Candando", amount: "320.000,00 Kz", status: "draft", date: "24/03/2026" },
]

export default function FacturacaoPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Facturação" description="Gestão de facturas e vendas">
        <Button asChild>
          <Link href="/facturacao/facturas">
            <FileText className="h-4 w-4" /> Ver Facturas
          </Link>
        </Button>
        <Button asChild>
          <Link href="/facturacao/facturas/nova">
            <Plus className="h-4 w-4" /> Nova Factura
          </Link>
        </Button>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Facturado"
          value="12.500.000 Kz"
          icon={TrendingUp}
          description="Este mês"
        />
        <StatCard
          title="Pagas"
          value="28"
          icon={CheckCircle2}
          description="8.200.000 Kz"
        />
        <StatCard
          title="Pendentes"
          value="12"
          icon={Clock}
          description="3.100.000 Kz"
        />
        <StatCard
          title="Vencidas"
          value="5"
          icon={AlertTriangle}
          description="1.200.000 Kz"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">Últimas Facturas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left">
                  <th className="pb-3 font-medium text-muted-foreground">Número</th>
                  <th className="pb-3 font-medium text-muted-foreground">Cliente</th>
                  <th className="pb-3 font-medium text-muted-foreground">Data</th>
                  <th className="pb-3 font-medium text-muted-foreground text-right">Valor</th>
                  <th className="pb-3 font-medium text-muted-foreground text-center">Estado</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr key={inv.number} className="border-b last:border-0 hover:bg-muted/50">
                    <td className="py-3 font-medium">{inv.number}</td>
                    <td className="py-3">{inv.client}</td>
                    <td className="py-3 text-muted-foreground">{inv.date}</td>
                    <td className="py-3 text-right font-medium">{inv.amount}</td>
                    <td className="py-3 text-center">
                      <StatusBadge status={inv.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
