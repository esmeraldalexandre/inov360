"use client"

import { useState } from "react"
import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Smartphone, Send, Plus, TrendingUp, Users, CheckCircle2 } from "lucide-react"

const campanhas = [
  { id: "1", mensagem: "INOV 360: A sua factura FT 2026/00044 está disponível. Valor: 890.000 Kz. www.inov360.ao", destinatarios: 1, entregues: 1, data: "08/04/2026 10:30" },
  { id: "2", mensagem: "Promoção especial: 20% desconto em todos os serviços até 30/04. Contacto: +244 923 000 000", destinatarios: 245, entregues: 240, data: "05/04/2026 09:00" },
  { id: "3", mensagem: "Lembrete: A sua factura vence amanhã. Por favor, efectue o pagamento.", destinatarios: 15, entregues: 15, data: "03/04/2026 08:00" },
  { id: "4", mensagem: "Obrigado pela sua compra! Pode avaliar-nos em www.inov360.ao/review", destinatarios: 78, entregues: 76, data: "01/04/2026 18:00" },
]

export default function SMSPage() {
  const [showForm, setShowForm] = useState(false)
  const [mensagem, setMensagem] = useState("")
  const maxChars = 160
  const charsRestantes = maxChars - mensagem.length

  return (
    <div className="space-y-4">
      <PageHeader title="Marketing SMS" description="Crie, envie e rastreie SMSs em massa">
        <Button size="sm" onClick={() => setShowForm(!showForm)}><Plus className="h-3 w-3" /> Nova Campanha SMS</Button>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard title="SMSs Enviados" value="332" icon={Send} description="Este mês" />
        <StatCard title="Taxa Entrega" value="98.5%" icon={CheckCircle2} />
        <StatCard title="Contactos" value="1.450" icon={Users} />
        <StatCard title="Crédito SMS" value="8.750" icon={TrendingUp} description="Restantes" />
      </div>

      {showForm && (
        <Card className="border-primary/20">
          <CardHeader><CardTitle className="text-base">Nova Campanha SMS</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="text-sm font-medium mb-1 block">Nome da Campanha</label><Input placeholder="Ex: Promoção Maio" /></div>
              <div><label className="text-sm font-medium mb-1 block">Lista de Destinatários</label>
                <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                  <option>Todos os Contactos (1.450)</option><option>Clientes Activos (156)</option><option>Clientes VIP (45)</option>
                </select></div>
              <div><label className="text-sm font-medium mb-1 block">Remetente (Sender ID)</label><Input defaultValue="INOV360" maxLength={11} /></div>
              <div><label className="text-sm font-medium mb-1 block">Data de Envio</label><Input type="datetime-local" /></div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-sm font-medium">Mensagem</label>
                <span className={"text-xs " + (charsRestantes < 20 ? "text-red-600 font-semibold" : "text-muted-foreground")}>{charsRestantes}/{maxChars} caracteres</span>
              </div>
              <textarea rows={4} maxLength={maxChars} value={mensagem} onChange={e => setMensagem(e.target.value)} className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm" placeholder="Escreva a sua mensagem SMS (máx 160 caracteres)..." />
            </div>
            <div className="rounded-lg bg-muted/50 p-3 text-xs">
              <strong>Pré-visualização:</strong>
              <div className="mt-2 max-w-xs bg-green-100 dark:bg-green-900/30 rounded-2xl rounded-bl-sm p-3 text-sm">
                {mensagem || "A sua mensagem aparecerá aqui..."}
              </div>
            </div>
            <div className="flex gap-3">
              <Button><Send className="h-4 w-4" /> Enviar Agora</Button>
              <Button variant="outline">Agendar</Button>
              <Button variant="ghost" onClick={() => setShowForm(false)}>Cancelar</Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader><CardTitle className="text-base">Histórico de SMSs</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {campanhas.map(c => (
              <div key={c.id} className="flex items-start gap-3 p-3 rounded-lg border hover:bg-muted/50">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-50">
                  <Smartphone className="h-5 w-5 text-green-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm">{c.mensagem}</p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                    <span>{c.data}</span>
                    <span>{c.destinatarios} destinatário(s)</span>
                    <Badge variant="success" className="text-[10px]">{c.entregues}/{c.destinatarios} entregues</Badge>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
