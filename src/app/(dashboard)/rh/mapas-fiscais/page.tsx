"use client"

import { PageHeader } from "@/components/shared/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { StatCard } from "@/components/shared/stat-card"
import { Download, Calculator, Shield, FileText } from "lucide-react"
import { exportToPDF, exportToExcel } from "@/lib/utils/export"

const irtData = [
  { funcionario: "António Manuel", cargo: "Director Geral", salario: 1500000, irt: 240500, inss_emp: 45000, inss_ent: 120000 },
  { funcionario: "Maria Santos", cargo: "Contabilista", salario: 800000, irt: 130500, inss_emp: 24000, inss_ent: 64000 },
  { funcionario: "José Ferreira", cargo: "Gestor Vendas", salario: 650000, irt: 100500, inss_emp: 19500, inss_ent: 52000 },
  { funcionario: "Ana Costa", cargo: "Gestora RH", salario: 700000, irt: 110500, inss_emp: 21000, inss_ent: 56000 },
  { funcionario: "Pedro Neto", cargo: "Programador", salario: 900000, irt: 150500, inss_emp: 27000, inss_ent: 72000 },
  { funcionario: "Luísa Martins", cargo: "Vendedora", salario: 450000, irt: 60500, inss_emp: 13500, inss_ent: 36000 },
]

function fmt(v: number) { return new Intl.NumberFormat("pt-AO").format(v) + " Kz" }

export default function MapasFiscaisPage() {
  const totalSalarios = irtData.reduce((s, d) => s + d.salario, 0)
  const totalIRT = irtData.reduce((s, d) => s + d.irt, 0)
  const totalINSSemp = irtData.reduce((s, d) => s + d.inss_emp, 0)
  const totalINSSent = irtData.reduce((s, d) => s + d.inss_ent, 0)

  return (
    <div className="space-y-6">
      <PageHeader title="Mapas Fiscais — IRT e INSS" description="Extracção de mapas de impostos sobre rendimento do trabalho">
        <Button variant="outline" onClick={() => exportToPDF({
          title: "Mapa IRT — Imposto sobre Rendimento do Trabalho",
          subtitle: `Período: ${new Date().toLocaleDateString("pt-AO", { month: "long", year: "numeric" })}`,
          headers: ["Nº", "Funcionário", "Cargo", "Salário Bruto", "IRT Retido"],
          rows: irtData.map((d, i) => [i + 1, d.funcionario, d.cargo, fmt(d.salario), fmt(d.irt)]),
          totals: ["", "TOTAL", "", fmt(totalSalarios), fmt(totalIRT)],
          filename: `Mapa_IRT_${new Date().toISOString().slice(0,7)}`,
        })}><Download className="h-4 w-4" /> IRT PDF</Button>
        <Button variant="outline" onClick={() => exportToExcel({
          title: "Mapa IRT — Imposto sobre Rendimento do Trabalho",
          headers: ["Nº", "Funcionário", "Cargo", "Salário Bruto", "IRT Retido"],
          rows: irtData.map((d, i) => [i + 1, d.funcionario, d.cargo, d.salario, d.irt]),
          totals: ["", "TOTAL", "", totalSalarios, totalIRT],
          filename: `Mapa_IRT_${new Date().toISOString().slice(0,7)}`,
          sheetName: "IRT",
        })}><Download className="h-4 w-4" /> IRT Excel</Button>
        <Button variant="outline" onClick={() => exportToPDF({
          title: "Mapa INSS — Segurança Social",
          subtitle: `Período: ${new Date().toLocaleDateString("pt-AO", { month: "long", year: "numeric" })}`,
          headers: ["Nº", "Funcionário", "Salário Bruto", "INSS Emp. (3%)", "INSS Ent. (8%)", "Total INSS"],
          rows: irtData.map((d, i) => [i + 1, d.funcionario, fmt(d.salario), fmt(d.inss_emp), fmt(d.inss_ent), fmt(d.inss_emp + d.inss_ent)]),
          totals: ["", "TOTAL", fmt(totalSalarios), fmt(totalINSSemp), fmt(totalINSSent), fmt(totalINSSemp + totalINSSent)],
          filename: `Mapa_INSS_${new Date().toISOString().slice(0,7)}`,
        })}><Download className="h-4 w-4" /> INSS PDF</Button>
        <Button variant="outline" onClick={() => exportToExcel({
          title: "Mapa INSS — Segurança Social",
          headers: ["Nº", "Funcionário", "Salário Bruto", "INSS Empregado (3%)", "INSS Entidade (8%)", "Total INSS"],
          rows: irtData.map((d, i) => [i + 1, d.funcionario, d.salario, d.inss_emp, d.inss_ent, d.inss_emp + d.inss_ent]),
          totals: ["", "TOTAL", totalSalarios, totalINSSemp, totalINSSent, totalINSSemp + totalINSSent],
          filename: `Mapa_INSS_${new Date().toISOString().slice(0,7)}`,
          sheetName: "INSS",
        })}><Download className="h-4 w-4" /> INSS Excel</Button>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Salários" value={fmt(totalSalarios)} icon={FileText} />
        <StatCard title="Total IRT" value={fmt(totalIRT)} icon={Calculator} description="A entregar à AGT" />
        <StatCard title="INSS Empregado (3%)" value={fmt(totalINSSemp)} icon={Shield} />
        <StatCard title="INSS Entidade (8%)" value={fmt(totalINSSent)} icon={Shield} description="Encargo patronal" />
      </div>

      {/* Mapa IRT */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Mapa IRT — Imposto sobre Rendimento do Trabalho</CardTitle>
            <Button variant="outline" size="sm"><Download className="h-3 w-3" /> Excel</Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left bg-muted/50">
                  <th className="pb-3 pt-2 px-2 font-medium text-muted-foreground">Nº</th>
                  <th className="pb-3 pt-2 px-2 font-medium text-muted-foreground">Funcionário</th>
                  <th className="pb-3 pt-2 px-2 font-medium text-muted-foreground">Cargo</th>
                  <th className="pb-3 pt-2 px-2 font-medium text-muted-foreground text-right">Salário Bruto</th>
                  <th className="pb-3 pt-2 px-2 font-medium text-muted-foreground text-right">IRT Retido</th>
                </tr>
              </thead>
              <tbody>
                {irtData.map((d, i) => (
                  <tr key={d.funcionario} className="border-b last:border-0 hover:bg-muted/30">
                    <td className="py-2.5 px-2 text-muted-foreground">{i + 1}</td>
                    <td className="py-2.5 px-2 font-medium">{d.funcionario}</td>
                    <td className="py-2.5 px-2 text-muted-foreground">{d.cargo}</td>
                    <td className="py-2.5 px-2 text-right">{fmt(d.salario)}</td>
                    <td className="py-2.5 px-2 text-right font-medium">{fmt(d.irt)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 font-semibold bg-muted/30">
                  <td colSpan={3} className="py-2.5 px-2">TOTAL</td>
                  <td className="py-2.5 px-2 text-right">{fmt(totalSalarios)}</td>
                  <td className="py-2.5 px-2 text-right">{fmt(totalIRT)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Mapa INSS */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Mapa INSS — Segurança Social</CardTitle>
            <Button variant="outline" size="sm"><Download className="h-3 w-3" /> Excel</Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left bg-muted/50">
                  <th className="pb-3 pt-2 px-2 font-medium text-muted-foreground">Nº</th>
                  <th className="pb-3 pt-2 px-2 font-medium text-muted-foreground">Funcionário</th>
                  <th className="pb-3 pt-2 px-2 font-medium text-muted-foreground text-right">Salário Bruto</th>
                  <th className="pb-3 pt-2 px-2 font-medium text-muted-foreground text-right">INSS Empregado (3%)</th>
                  <th className="pb-3 pt-2 px-2 font-medium text-muted-foreground text-right">INSS Entidade (8%)</th>
                  <th className="pb-3 pt-2 px-2 font-medium text-muted-foreground text-right">Total INSS</th>
                </tr>
              </thead>
              <tbody>
                {irtData.map((d, i) => (
                  <tr key={d.funcionario} className="border-b last:border-0 hover:bg-muted/30">
                    <td className="py-2.5 px-2 text-muted-foreground">{i + 1}</td>
                    <td className="py-2.5 px-2 font-medium">{d.funcionario}</td>
                    <td className="py-2.5 px-2 text-right">{fmt(d.salario)}</td>
                    <td className="py-2.5 px-2 text-right">{fmt(d.inss_emp)}</td>
                    <td className="py-2.5 px-2 text-right">{fmt(d.inss_ent)}</td>
                    <td className="py-2.5 px-2 text-right font-medium">{fmt(d.inss_emp + d.inss_ent)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 font-semibold bg-muted/30">
                  <td colSpan={2} className="py-2.5 px-2">TOTAL</td>
                  <td className="py-2.5 px-2 text-right">{fmt(totalSalarios)}</td>
                  <td className="py-2.5 px-2 text-right">{fmt(totalINSSemp)}</td>
                  <td className="py-2.5 px-2 text-right">{fmt(totalINSSent)}</td>
                  <td className="py-2.5 px-2 text-right">{fmt(totalINSSemp + totalINSSent)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
