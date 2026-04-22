"use client"

import { useState } from "react"
import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Mail, Send, Plus, TrendingUp, Users, Eye, MousePointer } from "lucide-react"

const campanhas = [
  { id: "1", assunto: "Novidades INOV 360 - Abril 2026", enviados: 1250, abertos: 860, cliques: 245, data: "05/04/2026", status: "sent" },
  { id: "2", assunto: "Promoção de Primavera — 20% desconto", enviados: 980, abertos: 720, cliques: 180, data: "28/03/2026", status: "sent" },
  { id: "3", assunto: "Newsletter Mensal — Março", enviados: 1100, abertos: 680, cliques: 140, data: "01/03/2026", status: "sent" },
  { id: "4", assunto: "Webinar Gratuito sobre Facturação AGT", enviados: 0, abertos: 0, cliques: 0, data: "15/04/2026", status: "scheduled" },
  { id: "5", assunto: "Draft - Actualização de Produto", enviados: 0, abertos: 0, cliques: 0, data: "-", status: "draft" },
]

export default function EmailPage() {
  const [showForm, setShowForm] = useState(false)

  return (
    <div className="space-y-4">
      <PageHeader title="Marketing Email" description="Criar, enviar e rastrear campanhas de email">
        <Button size="sm" onClick={() => setShowForm(!showForm)}><Plus className="h-3 w-3" /> Nova Campanha</Button>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard title="Emails Enviados" value="3.330" icon={Send} description="Este mês" />
        <StatCard title="Taxa Abertura" value="68.5%" icon={Eye} description="Média" />
        <StatCard title="Taxa Cliques" value="18.2%" icon={MousePointer} />
        <StatCard title="Subscritores" value="2.450" icon={Users} description="+45 este mês" />
      </div>

      {showForm && (
        <Card className="border-primary/20">
          <CardHeader><CardTitle className="text-base">Nova Campanha de Email</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="text-sm font-medium mb-1 block">Nome da Campanha</label><Input placeholder="Ex: Promoção Maio" /></div>
              <div><label className="text-sm font-medium mb-1 block">Lista de Destinatários</label>
                <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                  <option>Todos os Clientes (156)</option><option>Subscritores Newsletter (2.450)</option><option>Clientes VIP (45)</option>
                </select></div>
              <div className="sm:col-span-2"><label className="text-sm font-medium mb-1 block">Assunto do Email</label><Input placeholder="Assunto chamativo" /></div>
              <div><label className="text-sm font-medium mb-1 block">Remetente</label><Input defaultValue="INOV 360 <noreply@inov360.ao>" /></div>
              <div><label className="text-sm font-medium mb-1 block">Data de Envio</label><Input type="datetime-local" /></div>
            </div>
            <div><label className="text-sm font-medium mb-1 block">Conteúdo</label>
              <textarea rows={8} className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono text-xs" placeholder="Olá {{nome}}, ..." /></div>
            <div className="flex gap-3">
              <Button><Send className="h-4 w-4" /> Enviar Agora</Button>
              <Button variant="outline">Agendar</Button>
              <Button variant="outline">Guardar Rascunho</Button>
              <Button variant="ghost" onClick={() => setShowForm(false)}>Cancelar</Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader><CardTitle className="text-base">Campanhas</CardTitle></CardHeader>
        <CardContent>
          <table className="w-full text-sm">
            <thead><tr className="border-b bg-muted/30 text-left">
              <th className="p-3 font-medium text-muted-foreground">Assunto</th>
              <th className="p-3 font-medium text-muted-foreground text-right">Enviados</th>
              <th className="p-3 font-medium text-muted-foreground text-right">Abertura</th>
              <th className="p-3 font-medium text-muted-foreground text-right">Cliques</th>
              <th className="p-3 font-medium text-muted-foreground">Data</th>
              <th className="p-3 font-medium text-muted-foreground text-center">Estado</th>
            </tr></thead>
            <tbody>
              {campanhas.map(c => (
                <tr key={c.id} className="border-b last:border-0 hover:bg-muted/50">
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-blue-500" />
                      <span className="font-medium">{c.assunto}</span>
                    </div>
                  </td>
                  <td className="p-3 text-right">{c.enviados}</td>
                  <td className="p-3 text-right">{c.enviados > 0 ? `${((c.abertos/c.enviados)*100).toFixed(1)}%` : "-"}</td>
                  <td className="p-3 text-right">{c.enviados > 0 ? `${((c.cliques/c.enviados)*100).toFixed(1)}%` : "-"}</td>
                  <td className="p-3 text-muted-foreground">{c.data}</td>
                  <td className="p-3 text-center">
                    <Badge variant={c.status === "sent" ? "success" : c.status === "scheduled" ? "warning" : "secondary"}>
                      {c.status === "sent" ? "Enviado" : c.status === "scheduled" ? "Agendado" : "Rascunho"}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  )
}
