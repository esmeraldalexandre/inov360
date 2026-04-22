"use client"

import { useState } from "react"
import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Search, Plus, Users, TrendingUp, BarChart3, Share2, Trash2 } from "lucide-react"

const pesquisas = [
  { id: "1", titulo: "Satisfação do Cliente — Q1 2026", respostas: 245, total: 500, nps: 72, status: "active", criado: "01/03/2026" },
  { id: "2", titulo: "Avaliação do Produto INOV 360", respostas: 180, total: 300, nps: 68, status: "active", criado: "15/03/2026" },
  { id: "3", titulo: "Pesquisa de Mercado — Angola PMEs", respostas: 420, total: 500, nps: 65, status: "completed", criado: "01/02/2026" },
  { id: "4", titulo: "Feedback do Website", respostas: 98, total: 200, nps: 75, status: "active", criado: "28/03/2026" },
]

export default function PesquisasPage() {
  const [showForm, setShowForm] = useState(false)
  const [perguntas, setPerguntas] = useState<{tipo: string; texto: string}[]>([{ tipo: "texto", texto: "" }])

  function addPergunta() { setPerguntas([...perguntas, { tipo: "texto", texto: "" }]) }
  function removePergunta(i: number) { setPerguntas(perguntas.filter((_, idx) => idx !== i)) }

  return (
    <div className="space-y-4">
      <PageHeader title="Pesquisas" description="Envie pesquisas e compartilhe resultados em tempo real">
        <Button size="sm" onClick={() => setShowForm(!showForm)}><Plus className="h-3 w-3" /> Nova Pesquisa</Button>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard title="Pesquisas Activas" value={String(pesquisas.filter(p => p.status === "active").length)} icon={Search} />
        <StatCard title="Respostas Totais" value="943" icon={Users} />
        <StatCard title="NPS Médio" value="70" icon={TrendingUp} description="Bom" />
        <StatCard title="Taxa Resposta" value="65%" icon={BarChart3} />
      </div>

      {showForm && (
        <Card className="border-primary/20">
          <CardHeader><CardTitle className="text-base">Criar Nova Pesquisa</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div><label className="text-sm font-medium mb-1 block">Título da Pesquisa</label><Input placeholder="Ex: Satisfação do Cliente" /></div>
            <div><label className="text-sm font-medium mb-1 block">Descrição</label>
              <textarea rows={2} className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm" placeholder="Breve descrição..." /></div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium">Perguntas</label>
                <Button variant="outline" size="sm" onClick={addPergunta}><Plus className="h-3 w-3" /> Adicionar</Button>
              </div>
              <div className="space-y-3">
                {perguntas.map((p, i) => (
                  <div key={i} className="flex gap-2 items-start">
                    <span className="text-sm font-semibold text-muted-foreground mt-2 w-6">{i + 1}.</span>
                    <select value={p.tipo} onChange={e => { const np = [...perguntas]; np[i].tipo = e.target.value; setPerguntas(np) }} className="h-10 rounded-md border border-input bg-background px-3 text-sm w-40">
                      <option value="texto">Texto Livre</option>
                      <option value="multipla">Escolha Múltipla</option>
                      <option value="unica">Escolha Única</option>
                      <option value="escala">Escala 1-10</option>
                      <option value="nps">NPS (0-10)</option>
                      <option value="sim-nao">Sim/Não</option>
                    </select>
                    <Input value={p.texto} onChange={e => { const np = [...perguntas]; np[i].texto = e.target.value; setPerguntas(np) }} placeholder="Escreva a pergunta..." />
                    <Button variant="ghost" size="icon" className="h-10 w-10" onClick={() => removePergunta(i)} disabled={perguntas.length === 1}>
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <Button>Publicar Pesquisa</Button>
              <Button variant="outline">Pré-visualizar</Button>
              <Button variant="ghost" onClick={() => setShowForm(false)}>Cancelar</Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader><CardTitle className="text-base">Pesquisas</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {pesquisas.map(p => (
              <div key={p.id} className="flex items-center gap-4 p-4 rounded-lg border hover:bg-muted/50">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50">
                  <Search className="h-6 w-6 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-sm">{p.titulo}</h3>
                  <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                    <span>Criado em {p.criado}</span>
                    <span>{p.respostas}/{p.total} respostas</span>
                    <span>NPS: <strong className={p.nps >= 70 ? "text-green-600" : p.nps >= 50 ? "text-yellow-600" : "text-red-600"}>{p.nps}</strong></span>
                  </div>
                  <div className="mt-2 h-1.5 w-full rounded-full bg-muted">
                    <div className="h-full rounded-full bg-blue-500" style={{ width: `${(p.respostas / p.total) * 100}%` }} />
                  </div>
                </div>
                <Badge variant={p.status === "active" ? "success" : "secondary"}>{p.status === "active" ? "Activa" : "Concluída"}</Badge>
                <Button variant="ghost" size="icon" className="h-8 w-8"><Share2 className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon" className="h-8 w-8"><BarChart3 className="h-4 w-4" /></Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
