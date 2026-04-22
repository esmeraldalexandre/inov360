"use client"

import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Receipt, TrendingUp, TrendingDown, Calculator } from "lucide-react"

export default function ImpostosPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Impostos" description="Resumo fiscal e declarações" />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="IVA Liquidado" value="1.750.000 Kz" icon={TrendingUp} description="Cobrado nas vendas" />
        <StatCard title="IVA Dedutível" value="420.000 Kz" icon={TrendingDown} description="Pago nas compras" />
        <StatCard title="IVA a Entregar" value="1.330.000 Kz" icon={Receipt} description="À AGT este mês" />
        <StatCard title="IRT Retido" value="890.000 Kz" icon={Calculator} description="Sobre salários" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">IVA - Resumo Mensal</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {["Janeiro", "Fevereiro", "Março", "Abril"].map((month, i) => (
                <div key={month} className="flex items-center justify-between py-2 border-b last:border-0">
                  <span className="text-sm font-medium">{month} 2026</span>
                  <div className="flex items-center gap-6 text-sm">
                    <span className="text-muted-foreground">Liquidado: <strong>1.750.000 Kz</strong></span>
                    <span className="text-muted-foreground">Dedutível: <strong>420.000 Kz</strong></span>
                    <span className="font-semibold">A pagar: 1.330.000 Kz</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Obrigações Fiscais</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 rounded-lg border">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-warning/10">
                  <Receipt className="h-5 w-5 text-warning" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">Declaração IVA - Abril 2026</p>
                  <p className="text-xs text-muted-foreground">Prazo: 30 de Maio</p>
                </div>
                <span className="text-xs bg-warning/10 text-warning px-2 py-1 rounded-full font-medium">Pendente</span>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-lg border">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-success/10">
                  <Calculator className="h-5 w-5 text-success" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">IRT - Março 2026</p>
                  <p className="text-xs text-muted-foreground">Entregue a 15/04/2026</p>
                </div>
                <span className="text-xs bg-success/10 text-success px-2 py-1 rounded-full font-medium">Pago</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
