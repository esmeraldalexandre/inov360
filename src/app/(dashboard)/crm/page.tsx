import type { Metadata } from "next"
import { PageHeader } from "@/components/shared/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

export const metadata: Metadata = { title: "CRM - Pipeline" }

const stages = [
  {
    name: "Qualificação",
    color: "bg-blue-500",
    deals: [
      { title: "Projecto ERP", company: "Total Energies", value: "5.000.000 Kz", probability: 20 },
      { title: "Consultoria TI", company: "Banco BFA", value: "2.500.000 Kz", probability: 30 },
    ],
  },
  {
    name: "Proposta",
    color: "bg-yellow-500",
    deals: [
      { title: "Software RH", company: "Chevron Angola", value: "8.000.000 Kz", probability: 50 },
      { title: "Migração Cloud", company: "ENDE EP", value: "3.200.000 Kz", probability: 40 },
      { title: "Formação TI", company: "Porto de Luanda", value: "1.500.000 Kz", probability: 60 },
    ],
  },
  {
    name: "Negociação",
    color: "bg-orange-500",
    deals: [
      { title: "Sistema Facturação", company: "Sonangol EP", value: "12.000.000 Kz", probability: 70 },
    ],
  },
  {
    name: "Ganho",
    color: "bg-green-500",
    deals: [
      { title: "Manutenção Anual", company: "TAAG Airlines", value: "4.800.000 Kz", probability: 100 },
      { title: "Licenciamento", company: "Unitel SA", value: "6.000.000 Kz", probability: 100 },
    ],
  },
]

export default function CRMPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Pipeline de Vendas" description="Acompanhe as suas oportunidades de negócio">
        <Button>
          <Plus className="h-4 w-4" /> Nova Oportunidade
        </Button>
      </PageHeader>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stages.map((stage) => (
          <div key={stage.name} className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className={`h-3 w-3 rounded-full ${stage.color}`} />
                <h3 className="font-semibold text-sm">{stage.name}</h3>
              </div>
              <span className="text-xs text-muted-foreground bg-muted rounded-full px-2 py-0.5">
                {stage.deals.length}
              </span>
            </div>

            <div className="space-y-2">
              {stage.deals.map((deal) => (
                <Card key={deal.title} className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardContent className="p-3">
                    <p className="font-medium text-sm">{deal.title}</p>
                    <p className="text-xs text-muted-foreground mt-1">{deal.company}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-sm font-semibold">{deal.value}</span>
                      <span className="text-xs text-muted-foreground">{deal.probability}%</span>
                    </div>
                    <div className="mt-2 h-1.5 w-full rounded-full bg-muted">
                      <div
                        className={`h-full rounded-full ${stage.color}`}
                        style={{ width: `${deal.probability}%` }}
                      />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
