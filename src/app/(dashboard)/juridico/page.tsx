"use client"

import { useState } from "react"
import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Plus, Scale, FileText, AlertTriangle, CheckCircle2, Clock, Briefcase } from "lucide-react"

const cases = [
  { id: "JUR-001", titulo: "Contrato de Prestação de Serviços - Total Energies", tipo: "Contrato", responsavel: "Dr. Manuel Costa", status: "em_curso", prioridade: "Alta", data: "01/04/2026", prazo: "30/04/2026" },
  { id: "JUR-002", titulo: "Revisão de Estatutos Sociais", tipo: "Societário", responsavel: "Dra. Ana Fernandes", status: "em_curso", prioridade: "Média", data: "15/03/2026", prazo: "15/05/2026" },
  { id: "JUR-003", titulo: "Litígio Laboral - Ex-funcionário", tipo: "Laboral", responsavel: "Dr. Manuel Costa", status: "pendente", prioridade: "Alta", data: "20/03/2026", prazo: "20/06/2026" },
  { id: "JUR-004", titulo: "Registo de Marca INOV 360", tipo: "Propriedade Intelectual", responsavel: "Dra. Ana Fernandes", status: "concluido", prioridade: "Baixa", data: "01/02/2026", prazo: "01/03/2026" },
  { id: "JUR-005", titulo: "Contrato de Arrendamento - Escritório Viana", tipo: "Contrato", responsavel: "Dr. Manuel Costa", status: "em_revisao", prioridade: "Média", data: "05/04/2026", prazo: "20/04/2026" },
]

const STATUS_MAP: Record<string, { label: string; variant: "default" | "success" | "warning" | "destructive" | "secondary" }> = {
  pendente: { label: "Pendente", variant: "warning" },
  em_curso: { label: "Em Curso", variant: "default" },
  em_revisao: { label: "Em Revisão", variant: "warning" },
  concluido: { label: "Concluído", variant: "success" },
  arquivado: { label: "Arquivado", variant: "secondary" },
}

export default function JuridicoPage() {
  const [activeTab, setActiveTab] = useState("processos")
  const [showForm, setShowForm] = useState(false)

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-1 border-b pb-2">
        <h1 className="text-lg font-semibold mr-4">Apoio Jurídico</h1>
        <button onClick={() => setActiveTab("processos")} className={"px-3 py-1.5 rounded-md text-sm cursor-pointer " + (activeTab === "processos" ? "bg-muted font-medium" : "hover:bg-muted/50 text-muted-foreground")}>Processos</button>
        <button onClick={() => setActiveTab("contratos")} className={"px-3 py-1.5 rounded-md text-sm cursor-pointer " + (activeTab === "contratos" ? "bg-muted font-medium" : "hover:bg-muted/50 text-muted-foreground")}>Contratos</button>
        <button onClick={() => setActiveTab("pareceres")} className={"px-3 py-1.5 rounded-md text-sm cursor-pointer " + (activeTab === "pareceres" ? "bg-muted font-medium" : "hover:bg-muted/50 text-muted-foreground")}>Pareceres</button>
        <button onClick={() => setActiveTab("compliance")} className={"px-3 py-1.5 rounded-md text-sm cursor-pointer " + (activeTab === "compliance" ? "bg-muted font-medium" : "hover:bg-muted/50 text-muted-foreground")}>Compliance</button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Processos Activos" value="3" icon={Briefcase} />
        <StatCard title="Em Revisão" value="1" icon={FileText} />
        <StatCard title="Concluídos (Ano)" value="8" icon={CheckCircle2} />
        <StatCard title="Prazo Próximo" value="2" icon={AlertTriangle} description="Nos próximos 30 dias" />
      </div>

      <div className="flex items-center justify-between">
        <Button size="sm" onClick={() => setShowForm(!showForm)}><Plus className="h-3 w-3" /> Novo Processo</Button>
      </div>

      {showForm && <Card className="border-primary/20"><CardContent className="p-6">
        <h3 className="font-semibold mb-4">Novo Processo Jurídico</h3>
        <form className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div><label className="text-sm font-medium mb-1 block">Título *</label><Input placeholder="Título do processo" required /></div>
            <div><label className="text-sm font-medium mb-1 block">Tipo</label>
              <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                <option>Contrato</option><option>Laboral</option><option>Societário</option><option>Fiscal</option><option>Propriedade Intelectual</option><option>Contencioso</option><option>Regulatório</option><option>Outro</option>
              </select></div>
            <div><label className="text-sm font-medium mb-1 block">Responsável</label><Input placeholder="Advogado/jurista" /></div>
            <div><label className="text-sm font-medium mb-1 block">Prioridade</label>
              <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                <option>Baixa</option><option>Média</option><option>Alta</option><option>Urgente</option>
              </select></div>
            <div><label className="text-sm font-medium mb-1 block">Data Início</label><Input type="date" /></div>
            <div><label className="text-sm font-medium mb-1 block">Prazo</label><Input type="date" /></div>
            <div><label className="text-sm font-medium mb-1 block">Parte Contrária</label><Input placeholder="Nome da contraparte" /></div>
            <div><label className="text-sm font-medium mb-1 block">Nº Processo Tribunal</label><Input placeholder="Nº de processo" /></div>
            <div><label className="text-sm font-medium mb-1 block">Valor Envolvido (Kz)</label><Input type="number" step="0.01" placeholder="0,00" /></div>
          </div>
          <div><label className="text-sm font-medium mb-1 block">Descrição</label><textarea rows={3} className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm" placeholder="Detalhes do processo..." /></div>
          <div><label className="text-sm font-medium mb-1 block">Anexos</label><input type="file" multiple className="text-sm file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-primary file:text-primary-foreground file:cursor-pointer" /></div>
          <div className="flex gap-3"><Button type="button">Criar Processo</Button><Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancelar</Button></div>
        </form>
      </CardContent></Card>}

      {activeTab === "processos" && <Card><CardContent className="p-0">
        <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b bg-muted/30 text-left">
          <th className="p-3 font-medium text-muted-foreground">ID</th>
          <th className="p-3 font-medium text-muted-foreground">Título</th>
          <th className="p-3 font-medium text-muted-foreground">Tipo</th>
          <th className="p-3 font-medium text-muted-foreground">Responsável</th>
          <th className="p-3 font-medium text-muted-foreground text-center">Prioridade</th>
          <th className="p-3 font-medium text-muted-foreground">Data</th>
          <th className="p-3 font-medium text-muted-foreground">Prazo</th>
          <th className="p-3 font-medium text-muted-foreground text-center">Estado</th>
        </tr></thead><tbody>
          {cases.map(c => <tr key={c.id} className="border-b last:border-0 hover:bg-muted/50 cursor-pointer">
            <td className="p-3 font-mono text-xs font-semibold text-primary">{c.id}</td>
            <td className="p-3 font-medium">{c.titulo}</td>
            <td className="p-3"><Badge variant="outline">{c.tipo}</Badge></td>
            <td className="p-3 text-muted-foreground">{c.responsavel}</td>
            <td className="p-3 text-center"><Badge variant={c.prioridade === "Alta" ? "destructive" : c.prioridade === "Média" ? "warning" : "secondary"}>{c.prioridade}</Badge></td>
            <td className="p-3 text-muted-foreground">{c.data}</td>
            <td className="p-3 text-muted-foreground">{c.prazo}</td>
            <td className="p-3 text-center"><Badge variant={STATUS_MAP[c.status]?.variant || "default"}>{STATUS_MAP[c.status]?.label || c.status}</Badge></td>
          </tr>)}
        </tbody></table></div>
      </CardContent></Card>}

      {activeTab === "contratos" && <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { titulo: "Contrato Prestação Serviços", parte: "Total Energies", valor: "12.000.000 Kz", validade: "31/12/2026", status: "Activo" },
          { titulo: "Contrato Arrendamento", parte: "Imobiliária Luanda", valor: "2.400.000 Kz/ano", validade: "30/06/2027", status: "Activo" },
          { titulo: "Contrato Fornecimento TI", parte: "Dell Angola", valor: "8.500.000 Kz", validade: "31/03/2027", status: "Activo" },
          { titulo: "Acordo de Confidencialidade", parte: "Sonangol EP", valor: "-", validade: "Indefinido", status: "Activo" },
        ].map(c => <Card key={c.titulo} className="hover:shadow-md transition-shadow cursor-pointer"><CardContent className="p-5">
          <h3 className="font-semibold text-sm">{c.titulo}</h3>
          <p className="text-xs text-muted-foreground mt-1">Parte: {c.parte}</p>
          <div className="flex items-center justify-between mt-3">
            <span className="text-sm font-medium">{c.valor}</span>
            <Badge variant="success">{c.status}</Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-2">Validade: {c.validade}</p>
        </CardContent></Card>)}
      </div>}

      {activeTab === "pareceres" && <Card><CardContent className="p-6 text-center text-sm text-muted-foreground">
        <Scale className="h-12 w-12 mx-auto mb-3 text-muted-foreground/50" />
        <p className="font-medium text-foreground">Pareceres Jurídicos</p>
        <p className="mt-1">Os pareceres e análises jurídicas serão listados aqui quando criados.</p>
        <Button className="mt-4"><Plus className="h-3 w-3" /> Novo Parecer</Button>
      </CardContent></Card>}

      {activeTab === "compliance" && <div className="space-y-4">
        {[
          { area: "Fiscal (AGT)", desc: "Conformidade com obrigações fiscais — IVA, IRT, Imposto Industrial", status: "Conforme", risk: "Baixo" },
          { area: "Laboral (LGT)", desc: "Lei Geral do Trabalho — contratos, férias, horários", status: "Conforme", risk: "Baixo" },
          { area: "Protecção de Dados", desc: "Lei de Protecção de Dados Pessoais de Angola", status: "Em Análise", risk: "Médio" },
          { area: "Branqueamento de Capitais", desc: "Lei de Prevenção e Combate ao Branqueamento de Capitais", status: "Conforme", risk: "Baixo" },
          { area: "Concorrência", desc: "Lei da Concorrência — práticas comerciais", status: "Conforme", risk: "Baixo" },
        ].map(c => <Card key={c.area}><CardContent className="p-5"><div className="flex items-center justify-between">
          <div><h3 className="font-semibold">{c.area}</h3><p className="text-sm text-muted-foreground mt-0.5">{c.desc}</p></div>
          <div className="flex items-center gap-2"><Badge variant={c.status === "Conforme" ? "success" : "warning"}>{c.status}</Badge><Badge variant={c.risk === "Baixo" ? "secondary" : "warning"}>Risco: {c.risk}</Badge></div>
        </div></CardContent></Card>)}
      </div>}
    </div>
  )
}
