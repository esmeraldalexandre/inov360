import type { Metadata } from "next"
import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { StatusBadge } from "@/components/shared/status-badge"
import { Users, Building2, CalendarDays, UserPlus } from "lucide-react"

export const metadata: Metadata = { title: "Recursos Humanos" }

const employees = [
  { name: "António Manuel", dept: "Administração", role: "Director Geral", status: "active" },
  { name: "Maria Santos", dept: "Financeiro", role: "Contabilista", status: "active" },
  { name: "José Ferreira", dept: "Comercial", role: "Gestor de Vendas", status: "active" },
  { name: "Ana Costa", dept: "RH", role: "Gestora RH", status: "on_leave" },
  { name: "Pedro Neto", dept: "TI", role: "Programador", status: "active" },
  { name: "Luísa Martins", dept: "Comercial", role: "Vendedora", status: "active" },
]

export default function RHPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Recursos Humanos" description="Gestão de pessoas e folha de pagamento" />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Funcionários" value="24" icon={Users} description="18 activos" />
        <StatCard title="Departamentos" value="6" icon={Building2} />
        <StatCard title="De Férias" value="3" icon={CalendarDays} description="Este mês" />
        <StatCard title="Novas Contratações" value="2" icon={UserPlus} description="Este trimestre" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">Funcionários</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left">
                  <th className="pb-3 font-medium text-muted-foreground">Nome</th>
                  <th className="pb-3 font-medium text-muted-foreground">Departamento</th>
                  <th className="pb-3 font-medium text-muted-foreground">Função</th>
                  <th className="pb-3 font-medium text-muted-foreground text-center">Estado</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((e) => (
                  <tr key={e.name} className="border-b last:border-0 hover:bg-muted/50 cursor-pointer">
                    <td className="py-3 font-medium">{e.name}</td>
                    <td className="py-3 text-muted-foreground">{e.dept}</td>
                    <td className="py-3 text-muted-foreground">{e.role}</td>
                    <td className="py-3 text-center"><StatusBadge status={e.status} /></td>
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
