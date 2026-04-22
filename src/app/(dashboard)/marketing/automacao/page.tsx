"use client"

import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Send, Zap, Play, Pause, Plus, TrendingUp, Users, Mail, MessageCircle } from "lucide-react"

const campanhas = [
  { id: "1", nome: "Boas-Vindas Novos Clientes", tipo: "Email", gatilho: "Novo registo", status: "active", enviados: 245, abertura: 68, conversao: 12, icon: Mail },
  { id: "2", nome: "Recuperação Carrinho Abandonado", tipo: "Email + SMS", gatilho: "Carrinho 24h", status: "active", enviados: 180, abertura: 42, conversao: 8, icon: Zap },
  { id: "3", nome: "Aniversário do Cliente", tipo: "Email", gatilho: "Data aniversário", status: "active", enviados: 56, abertura: 85, conversao: 22, icon: Mail },
  { id: "4", nome: "Lembrete de Factura Vencida", tipo: "SMS", gatilho: "Factura vencida 3 dias", status: "active", enviados: 34, abertura: 95, conversao: 60, icon: MessageCircle },
  { id: "5", nome: "Campanha de Natal 2026", tipo: "Email", gatilho: "Manual", status: "paused", enviados: 0, abertura: 0, conversao: 0, icon: Mail },
]

export default function AutomacaoPage() {
  return (
    <div className="space-y-4">
      <PageHeader title="Marketing Automação" description="Campanhas automatizadas em massa">
        <Button size="sm"><Plus className="h-3 w-3" /> Nova Campanha</Button>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard title="Campanhas Activas" value={String(campanhas.filter(c => c.status === "active").length)} icon={Zap} />
        <StatCard title="Mensagens Enviadas" value="515" icon={Send} description="Este mês" />
        <StatCard title="Taxa Abertura" value="62%" icon={TrendingUp} />
        <StatCard title="Conversões" value="18%" icon={Users} description="Taxa média" />
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Campanhas Activas</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {campanhas.map(c => (
              <div key={c.id} className="flex items-center gap-4 p-4 rounded-lg border hover:bg-muted/50">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-purple-50">
                  <c.icon className="h-6 w-6 text-purple-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-sm">{c.nome}</h3>
                  <p className="text-xs text-muted-foreground">Gatilho: {c.gatilho} | Tipo: {c.tipo}</p>
                  <div className="flex items-center gap-4 mt-2 text-xs">
                    <span className="text-muted-foreground">Enviados: <strong className="text-foreground">{c.enviados}</strong></span>
                    <span className="text-muted-foreground">Abertura: <strong className="text-green-600">{c.abertura}%</strong></span>
                    <span className="text-muted-foreground">Conversão: <strong className="text-blue-600">{c.conversao}%</strong></span>
                  </div>
                </div>
                <Badge variant={c.status === "active" ? "success" : "secondary"}>{c.status === "active" ? "Activa" : "Pausada"}</Badge>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  {c.status === "active" ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Workflows Disponíveis</CardTitle></CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { nome: "Sequência Boas-Vindas", desc: "3 emails ao longo de 7 dias" },
              { nome: "Lead Nurturing", desc: "Educação progressiva do cliente" },
              { nome: "Reactivação", desc: "Clientes inactivos há 90+ dias" },
              { nome: "Pós-Compra", desc: "Agradecimento + pedido review" },
              { nome: "Abandono Carrinho", desc: "Recuperar vendas perdidas" },
              { nome: "Aniversário", desc: "Ofertas especiais no dia" },
            ].map(w => (
              <div key={w.nome} className="p-4 rounded-lg border hover:border-primary cursor-pointer">
                <h4 className="font-medium text-sm">{w.nome}</h4>
                <p className="text-xs text-muted-foreground mt-1">{w.desc}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
