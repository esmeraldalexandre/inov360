"use client"

import { useState } from "react"
import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Plus, Monitor, Server, Wifi, Shield, AlertTriangle, CheckCircle2, Clock, HardDrive, Loader2 } from "lucide-react"

const tickets = [
  { id: "TI-001", assunto: "Computador não liga", solicitante: "Maria Santos", dept: "Financeiro", prioridade: "Alta", status: "aberto", data: "09/04/2026" },
  { id: "TI-002", assunto: "Instalar software contabilidade", solicitante: "José Ferreira", dept: "Comercial", prioridade: "Média", status: "em_curso", data: "08/04/2026" },
  { id: "TI-003", assunto: "Email não envia anexos", solicitante: "Ana Costa", dept: "RH", prioridade: "Baixa", status: "resolvido", data: "07/04/2026" },
  { id: "TI-004", assunto: "Acesso à rede VPN", solicitante: "Pedro Neto", dept: "TI", prioridade: "Alta", status: "aberto", data: "09/04/2026" },
  { id: "TI-005", assunto: "Impressora não imprime", solicitante: "Luísa Martins", dept: "Comercial", prioridade: "Média", status: "em_curso", data: "06/04/2026" },
]

const equipment = [
  { tipo: "Computadores", total: 24, activos: 22, manutencao: 2 },
  { tipo: "Impressoras", total: 6, activos: 5, manutencao: 1 },
  { tipo: "Servidores", total: 3, activos: 3, manutencao: 0 },
  { tipo: "Routers/Switches", total: 8, activos: 8, manutencao: 0 },
  { tipo: "Telefones IP", total: 15, activos: 14, manutencao: 1 },
]

const STATUS_MAP: Record<string, { label: string; variant: "default" | "success" | "warning" | "destructive" }> = {
  aberto: { label: "Aberto", variant: "destructive" },
  em_curso: { label: "Em Curso", variant: "warning" },
  resolvido: { label: "Resolvido", variant: "success" },
  fechado: { label: "Fechado", variant: "default" },
}

export default function TIPage() {
  const [showNewTicket, setShowNewTicket] = useState(false)
  const [activeTab, setActiveTab] = useState("tickets")

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-1 border-b pb-2">
        <h1 className="text-lg font-semibold mr-4">Tecnologias de Informação</h1>
        <button onClick={() => setActiveTab("tickets")} className={"px-3 py-1.5 rounded-md text-sm cursor-pointer " + (activeTab === "tickets" ? "bg-muted font-medium" : "hover:bg-muted/50 text-muted-foreground")}>Tickets Suporte</button>
        <button onClick={() => setActiveTab("equipamento")} className={"px-3 py-1.5 rounded-md text-sm cursor-pointer " + (activeTab === "equipamento" ? "bg-muted font-medium" : "hover:bg-muted/50 text-muted-foreground")}>Equipamento</button>
        <button onClick={() => setActiveTab("infra")} className={"px-3 py-1.5 rounded-md text-sm cursor-pointer " + (activeTab === "infra" ? "bg-muted font-medium" : "hover:bg-muted/50 text-muted-foreground")}>Infraestrutura</button>
        <button onClick={() => setActiveTab("licencas")} className={"px-3 py-1.5 rounded-md text-sm cursor-pointer " + (activeTab === "licencas" ? "bg-muted font-medium" : "hover:bg-muted/50 text-muted-foreground")}>Licenças Software</button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Tickets Abertos" value="2" icon={AlertTriangle} description="Requerem atenção" />
        <StatCard title="Em Curso" value="2" icon={Clock} />
        <StatCard title="Resolvidos (Mês)" value="15" icon={CheckCircle2} />
        <StatCard title="Equipamentos" value="56" icon={Monitor} description="49 activos" />
      </div>

      {activeTab === "tickets" && <>
        <div className="flex items-center justify-between">
          <Button size="sm" onClick={() => setShowNewTicket(!showNewTicket)}><Plus className="h-3 w-3" /> Novo Ticket</Button>
        </div>

        {showNewTicket && <Card className="border-primary/20"><CardContent className="p-6">
          <h3 className="font-semibold mb-4">Novo Ticket de Suporte</h3>
          <form className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div><label className="text-sm font-medium mb-1 block">Assunto *</label><Input placeholder="Descreva o problema" required /></div>
              <div><label className="text-sm font-medium mb-1 block">Solicitante</label><Input placeholder="Nome do solicitante" /></div>
              <div><label className="text-sm font-medium mb-1 block">Departamento</label>
                <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                  <option>Administração</option><option>Financeiro</option><option>Comercial</option><option>RH</option><option>TI</option><option>Jurídico</option><option>Marketing</option>
                </select></div>
              <div><label className="text-sm font-medium mb-1 block">Prioridade</label>
                <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                  <option value="baixa">Baixa</option><option value="media">Média</option><option value="alta">Alta</option><option value="critica">Crítica</option>
                </select></div>
              <div><label className="text-sm font-medium mb-1 block">Tipo</label>
                <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                  <option>Hardware</option><option>Software</option><option>Rede</option><option>Email</option><option>Acesso/Permissões</option><option>Impressora</option><option>Outro</option>
                </select></div>
              <div><label className="text-sm font-medium mb-1 block">Atribuir a</label><Input placeholder="Técnico responsável" /></div>
            </div>
            <div><label className="text-sm font-medium mb-1 block">Descrição detalhada</label><textarea rows={3} className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm" placeholder="Descreva o problema em detalhe..." /></div>
            <div><label className="text-sm font-medium mb-1 block">Anexos</label><input type="file" multiple className="text-sm" /></div>
            <div className="flex gap-3"><Button type="button">Criar Ticket</Button><Button type="button" variant="outline" onClick={() => setShowNewTicket(false)}>Cancelar</Button></div>
          </form>
        </CardContent></Card>}

        <Card><CardContent className="p-0">
          <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b bg-muted/30 text-left">
            <th className="p-3 font-medium text-muted-foreground">ID</th><th className="p-3 font-medium text-muted-foreground">Assunto</th><th className="p-3 font-medium text-muted-foreground">Solicitante</th><th className="p-3 font-medium text-muted-foreground">Departamento</th><th className="p-3 font-medium text-muted-foreground text-center">Prioridade</th><th className="p-3 font-medium text-muted-foreground text-center">Estado</th><th className="p-3 font-medium text-muted-foreground">Data</th>
          </tr></thead><tbody>
            {tickets.map(t => <tr key={t.id} className="border-b last:border-0 hover:bg-muted/50 cursor-pointer">
              <td className="p-3 font-mono text-xs font-medium text-primary">{t.id}</td>
              <td className="p-3 font-medium">{t.assunto}</td>
              <td className="p-3 text-muted-foreground">{t.solicitante}</td>
              <td className="p-3 text-muted-foreground">{t.dept}</td>
              <td className="p-3 text-center"><Badge variant={t.prioridade === "Alta" ? "destructive" : t.prioridade === "Média" ? "warning" : "secondary"}>{t.prioridade}</Badge></td>
              <td className="p-3 text-center"><Badge variant={STATUS_MAP[t.status]?.variant || "default"}>{STATUS_MAP[t.status]?.label || t.status}</Badge></td>
              <td className="p-3 text-muted-foreground">{t.data}</td>
            </tr>)}
          </tbody></table></div>
        </CardContent></Card>
      </>}

      {activeTab === "equipamento" && <Card><CardHeader><CardTitle className="text-base">Inventário de Equipamento TI</CardTitle></CardHeader><CardContent>
        <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b bg-muted/30 text-left">
          <th className="p-3 font-medium text-muted-foreground">Tipo</th><th className="p-3 font-medium text-muted-foreground text-center">Total</th><th className="p-3 font-medium text-muted-foreground text-center">Activos</th><th className="p-3 font-medium text-muted-foreground text-center">Em Manutenção</th><th className="p-3 font-medium text-muted-foreground text-center">Taxa Disponibilidade</th>
        </tr></thead><tbody>
          {equipment.map(e => <tr key={e.tipo} className="border-b last:border-0 hover:bg-muted/50">
            <td className="p-3 font-medium">{e.tipo}</td><td className="p-3 text-center">{e.total}</td><td className="p-3 text-center text-green-600 font-medium">{e.activos}</td><td className="p-3 text-center text-orange-600">{e.manutencao}</td>
            <td className="p-3 text-center"><Badge variant={e.activos/e.total > 0.9 ? "success" : "warning"}>{((e.activos/e.total)*100).toFixed(0)}%</Badge></td>
          </tr>)}
        </tbody></table></div>
      </CardContent></Card>}

      {activeTab === "infra" && <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { nome: "Servidor Principal", icon: Server, status: "Online", uptime: "99.9%", ip: "192.168.1.10" },
          { nome: "Servidor Backup", icon: HardDrive, status: "Online", uptime: "99.8%", ip: "192.168.1.11" },
          { nome: "Firewall", icon: Shield, status: "Online", uptime: "100%", ip: "192.168.1.1" },
          { nome: "Router Principal", icon: Wifi, status: "Online", uptime: "99.7%", ip: "192.168.1.254" },
          { nome: "Switch Core", icon: Monitor, status: "Online", uptime: "100%", ip: "192.168.1.2" },
          { nome: "NAS Storage", icon: HardDrive, status: "Online", uptime: "99.9%", ip: "192.168.1.20" },
        ].map(s => <Card key={s.nome}><CardContent className="p-5"><div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-50"><s.icon className="h-5 w-5 text-green-600" /></div>
          <div><h3 className="font-semibold text-sm">{s.nome}</h3><p className="text-xs text-muted-foreground">IP: {s.ip}</p>
          <div className="flex items-center gap-2 mt-2"><Badge variant="success">{s.status}</Badge><span className="text-xs text-muted-foreground">Uptime: {s.uptime}</span></div></div>
        </div></CardContent></Card>)}
      </div>}

      {activeTab === "licencas" && <Card><CardHeader><CardTitle className="text-base">Licenças de Software</CardTitle></CardHeader><CardContent>
        <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b bg-muted/30 text-left">
          <th className="p-3 font-medium text-muted-foreground">Software</th><th className="p-3 font-medium text-muted-foreground text-center">Licenças</th><th className="p-3 font-medium text-muted-foreground text-center">Em Uso</th><th className="p-3 font-medium text-muted-foreground">Validade</th><th className="p-3 font-medium text-muted-foreground text-center">Estado</th>
        </tr></thead><tbody>
          {[
            { sw: "Microsoft 365 Business", lic: 30, uso: 24, val: "12/2026", ok: true },
            { sw: "Antivírus Kaspersky", lic: 30, uso: 24, val: "06/2026", ok: true },
            { sw: "Adobe Creative Cloud", lic: 5, uso: 3, val: "09/2026", ok: true },
            { sw: "INOV 360 ERP", lic: 50, uso: 6, val: "Ilimitada", ok: true },
            { sw: "Zoom Business", lic: 10, uso: 8, val: "03/2027", ok: true },
          ].map(l => <tr key={l.sw} className="border-b last:border-0 hover:bg-muted/50">
            <td className="p-3 font-medium">{l.sw}</td><td className="p-3 text-center">{l.lic}</td><td className="p-3 text-center">{l.uso}</td><td className="p-3 text-muted-foreground">{l.val}</td>
            <td className="p-3 text-center"><Badge variant="success">Activa</Badge></td>
          </tr>)}
        </tbody></table></div>
      </CardContent></Card>}
    </div>
  )
}
