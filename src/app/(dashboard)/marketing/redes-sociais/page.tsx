"use client"

import { useState } from "react"
import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Heart, ThumbsUp, MessageSquare, Share2, Plus, TrendingUp, Users, Eye } from "lucide-react"

const redes = [
  { nome: "Facebook", icon: "📘", color: "bg-blue-600", seguidores: 4520, posts: 45, engagement: 8.5 },
  { nome: "Instagram", icon: "📷", color: "bg-pink-500", seguidores: 3280, posts: 78, engagement: 12.3 },
  { nome: "LinkedIn", icon: "💼", color: "bg-blue-700", seguidores: 1890, posts: 32, engagement: 15.2 },
  { nome: "Twitter / X", icon: "🐦", color: "bg-slate-900", seguidores: 890, posts: 120, engagement: 4.8 },
]

const posts = [
  { id: "1", rede: "Facebook", texto: "Lançamento do novo módulo de Tesouraria no INOV 360! 🎉", likes: 245, comentarios: 32, partilhas: 18, data: "08/04/2026" },
  { id: "2", rede: "Instagram", texto: "Conheça como automatizar a sua facturação em 5 minutos", likes: 890, comentarios: 45, partilhas: 67, data: "05/04/2026" },
  { id: "3", rede: "LinkedIn", texto: "5 dicas para gestão financeira eficaz em PMEs angolanas", likes: 156, comentarios: 28, partilhas: 42, data: "03/04/2026" },
  { id: "4", rede: "Facebook", texto: "Promoção especial para novos clientes — 30% desconto no primeiro mês", likes: 420, comentarios: 18, partilhas: 95, data: "01/04/2026" },
]

export default function RedesSociaisPage() {
  const [showForm, setShowForm] = useState(false)

  return (
    <div className="space-y-4">
      <PageHeader title="Redes Sociais" description="Gerencie as redes sociais e interacção com visitantes">
        <Button size="sm" onClick={() => setShowForm(!showForm)}><Plus className="h-3 w-3" /> Nova Publicação</Button>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard title="Seguidores Totais" value="10.580" icon={Users} description="+156 esta semana" />
        <StatCard title="Alcance Mensal" value="45.2K" icon={Eye} />
        <StatCard title="Engagement" value="10.2%" icon={TrendingUp} description="Média" />
        <StatCard title="Publicações" value="275" icon={Heart} description="Este mês" />
      </div>

      {/* Redes Sociais Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {redes.map(r => (
          <Card key={r.nome} className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className={"flex h-12 w-12 items-center justify-center rounded-lg text-2xl " + r.color}>{r.icon}</div>
                <div>
                  <h3 className="font-semibold">{r.nome}</h3>
                  <p className="text-xs text-muted-foreground">Ligado</p>
                </div>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Seguidores</span><span className="font-semibold">{r.seguidores.toLocaleString()}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Posts</span><span className="font-semibold">{r.posts}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Engagement</span><Badge variant="success" className="text-[10px]">{r.engagement}%</Badge></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {showForm && (
        <Card className="border-primary/20">
          <CardHeader><CardTitle className="text-base">Nova Publicação</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Publicar em</label>
              <div className="flex gap-2 flex-wrap">
                {redes.map(r => (
                  <label key={r.nome} className="flex items-center gap-2 px-3 py-2 rounded-lg border hover:bg-muted/50 cursor-pointer">
                    <input type="checkbox" defaultChecked className="rounded" />
                    <span>{r.icon}</span>
                    <span className="text-sm">{r.nome}</span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Mensagem</label>
              <textarea rows={4} className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm" placeholder="O que quer partilhar?" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Imagem/Vídeo</label>
              <input type="file" accept="image/*,video/*" className="text-sm" />
            </div>
            <div className="flex gap-3">
              <Button>Publicar Agora</Button>
              <Button variant="outline">Agendar</Button>
              <Button variant="ghost" onClick={() => setShowForm(false)}>Cancelar</Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader><CardTitle className="text-base">Publicações Recentes</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {posts.map(p => (
              <div key={p.id} className="p-4 rounded-lg border hover:bg-muted/50">
                <div className="flex items-center justify-between mb-2">
                  <Badge variant="outline" className="text-xs">{p.rede}</Badge>
                  <span className="text-xs text-muted-foreground">{p.data}</span>
                </div>
                <p className="text-sm mb-3">{p.texto}</p>
                <div className="flex items-center gap-6 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><ThumbsUp className="h-3 w-3" /> {p.likes}</span>
                  <span className="flex items-center gap-1"><MessageSquare className="h-3 w-3" /> {p.comentarios}</span>
                  <span className="flex items-center gap-1"><Share2 className="h-3 w-3" /> {p.partilhas}</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
