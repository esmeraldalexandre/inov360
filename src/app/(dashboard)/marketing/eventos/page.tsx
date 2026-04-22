"use client"

import { useState } from "react"
import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Calendar, MapPin, Users, Ticket, Plus, Clock, DollarSign } from "lucide-react"

const eventos = [
  { id: "1", nome: "Workshop: Gestão Financeira para PMEs", data: "20/04/2026", hora: "09:00", local: "Hotel Epic Sana Luanda", inscritos: 45, capacidade: 60, preco: 15000, status: "upcoming" },
  { id: "2", nome: "Conferência INOV 360 — Futuro do ERP", data: "15/05/2026", hora: "08:30", local: "Centro de Convenções Talatona", inscritos: 120, capacidade: 200, preco: 25000, status: "upcoming" },
  { id: "3", nome: "Webinar: Novidades Fiscais 2026", data: "05/04/2026", hora: "15:00", local: "Online (Zoom)", inscritos: 280, capacidade: 500, preco: 0, status: "completed" },
  { id: "4", nome: "Formação: Facturação Electrónica AGT", data: "28/04/2026", hora: "14:00", local: "Escritório INOV — Miramar", inscritos: 15, capacidade: 20, preco: 35000, status: "upcoming" },
]

function fmt(v: number) { return new Intl.NumberFormat("pt-AO").format(v) + " Kz" }

export default function EventosPage() {
  const [showForm, setShowForm] = useState(false)

  return (
    <div className="space-y-4">
      <PageHeader title="Eventos" description="Publique eventos e venda ingressos">
        <Button size="sm" onClick={() => setShowForm(!showForm)}><Plus className="h-3 w-3" /> Novo Evento</Button>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard title="Eventos Activos" value={String(eventos.filter(e => e.status === "upcoming").length)} icon={Calendar} />
        <StatCard title="Inscritos" value="460" icon={Users} description="Total" />
        <StatCard title="Receita Eventos" value="5.625.000 Kz" icon={DollarSign} description="Este ano" />
        <StatCard title="Ocupação Média" value="73%" icon={Ticket} />
      </div>

      {showForm && (
        <Card className="border-primary/20">
          <CardHeader><CardTitle className="text-base">Criar Novo Evento</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2"><label className="text-sm font-medium mb-1 block">Nome do Evento</label><Input placeholder="Ex: Workshop Gestão Financeira" /></div>
              <div><label className="text-sm font-medium mb-1 block">Data</label><Input type="date" /></div>
              <div><label className="text-sm font-medium mb-1 block">Hora</label><Input type="time" /></div>
              <div className="sm:col-span-2"><label className="text-sm font-medium mb-1 block">Local</label><Input placeholder="Local do evento" /></div>
              <div><label className="text-sm font-medium mb-1 block">Capacidade</label><Input type="number" placeholder="Nº máx. de participantes" /></div>
              <div><label className="text-sm font-medium mb-1 block">Preço (Kz)</label><Input type="number" placeholder="0 para gratuito" /></div>
              <div className="sm:col-span-2"><label className="text-sm font-medium mb-1 block">Descrição</label>
                <textarea rows={3} className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm" placeholder="Descrição do evento..." /></div>
              <div><label className="text-sm font-medium mb-1 block">Imagem de Capa</label><Input type="file" accept="image/*" /></div>
            </div>
            <div className="flex gap-3">
              <Button>Publicar Evento</Button>
              <Button variant="outline">Guardar Rascunho</Button>
              <Button variant="ghost" onClick={() => setShowForm(false)}>Cancelar</Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {eventos.map(e => (
          <Card key={e.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-0">
              <div className="aspect-[2/1] bg-gradient-to-br from-red-400 to-orange-500 flex items-center justify-center rounded-t-lg relative">
                <Calendar className="h-16 w-16 text-white/90" />
                <div className="absolute top-3 right-3">
                  <Badge variant={e.status === "upcoming" ? "success" : "secondary"}>{e.status === "upcoming" ? "Próximo" : "Concluído"}</Badge>
                </div>
              </div>
              <div className="p-5">
                <h3 className="font-semibold text-base mb-3">{e.nome}</h3>
                <div className="space-y-2 text-sm text-muted-foreground mb-4">
                  <div className="flex items-center gap-2"><Calendar className="h-3.5 w-3.5" /> {e.data}</div>
                  <div className="flex items-center gap-2"><Clock className="h-3.5 w-3.5" /> {e.hora}</div>
                  <div className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5" /> {e.local}</div>
                </div>
                <div className="flex items-center justify-between pt-3 border-t">
                  <div>
                    <p className="text-xs text-muted-foreground">Inscritos</p>
                    <p className="font-semibold">{e.inscritos}/{e.capacidade}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">Preço</p>
                    <p className="font-semibold text-primary">{e.preco === 0 ? "Grátis" : fmt(e.preco)}</p>
                  </div>
                  <Button size="sm">Gerir</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
