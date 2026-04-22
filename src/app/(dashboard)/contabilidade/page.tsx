import type { Metadata } from "next"
import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, TrendingDown, Landmark, Receipt } from "lucide-react"

export const metadata: Metadata = { title: "Contabilidade" }

const recentEntries = [
  { number: "LC-2026/0089", date: "08/04/2026", description: "Factura FT 2026/00045 - Sonangol EP", debit: "1.425.000 Kz", credit: "1.425.000 Kz", status: "posted" },
  { number: "LC-2026/0088", date: "07/04/2026", description: "Pagamento recebido - BAI Banco", debit: "450.000 Kz", credit: "450.000 Kz", status: "posted" },
  { number: "LC-2026/0087", date: "05/04/2026", description: "Folha de Pagamento - Março 2026", debit: "4.800.000 Kz", credit: "4.800.000 Kz", status: "posted" },
  { number: "LC-2026/0086", date: "03/04/2026", description: "Despesas de escritório", debit: "120.000 Kz", credit: "120.000 Kz", status: "draft" },
]

export default function ContabilidadePage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Contabilidade" description="Visão geral contabilística" />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Receitas (Mês)" value="12.500.000 Kz" icon={TrendingUp} trend={{ value: 15, label: "vs mês anterior" }} />
        <StatCard title="Despesas (Mês)" value="7.800.000 Kz" icon={TrendingDown} trend={{ value: -3, label: "vs mês anterior" }} />
        <StatCard title="Resultado Líquido" value="4.700.000 Kz" icon={Landmark} description="Margem: 37.6%" />
        <StatCard title="IVA a Entregar" value="1.750.000 Kz" icon={Receipt} description="Período actual" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">Últimos Lançamentos</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left">
                  <th className="pb-3 font-medium text-muted-foreground">Número</th>
                  <th className="pb-3 font-medium text-muted-foreground">Data</th>
                  <th className="pb-3 font-medium text-muted-foreground">Descrição</th>
                  <th className="pb-3 font-medium text-muted-foreground text-right">Débito</th>
                  <th className="pb-3 font-medium text-muted-foreground text-right">Crédito</th>
                </tr>
              </thead>
              <tbody>
                {recentEntries.map((e) => (
                  <tr key={e.number} className="border-b last:border-0 hover:bg-muted/50">
                    <td className="py-3 font-medium">{e.number}</td>
                    <td className="py-3 text-muted-foreground">{e.date}</td>
                    <td className="py-3">{e.description}</td>
                    <td className="py-3 text-right">{e.debit}</td>
                    <td className="py-3 text-right">{e.credit}</td>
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
