"use client"

import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { BookMarked, Plus, Eye, MessageSquare, TrendingUp, Edit, Calendar } from "lucide-react"
import { useState } from "react"

const artigos = [
  { id: "1", titulo: "Como gerir finanças empresariais em Angola", autor: "Esmeralda Alexandre", data: "08/04/2026", views: 1250, comentarios: 8, status: "Publicado", categoria: "Finanças" },
  { id: "2", titulo: "Novidades fiscais da AGT para 2026", autor: "Admin", data: "05/04/2026", views: 890, comentarios: 15, status: "Publicado", categoria: "Fiscal" },
  { id: "3", titulo: "Boas práticas de facturação electrónica", autor: "Admin", data: "01/04/2026", views: 2340, comentarios: 23, status: "Publicado", categoria: "Facturação" },
  { id: "4", titulo: "Gestão de equipas em tempos de crise", autor: "Esmeralda Alexandre", data: "28/03/2026", views: 567, comentarios: 4, status: "Publicado", categoria: "RH" },
  { id: "5", titulo: "Inteligência artificial no ERP", autor: "Admin", data: "15/04/2026", views: 0, comentarios: 0, status: "Rascunho", categoria: "Tecnologia" },
]

export default function BlogPage() {
  const [showForm, setShowForm] = useState(false)

  return (
    <div className="space-y-4">
      <PageHeader title="Blog Corporativo" description="Publique anúncios, notícias e artigos">
        <Button size="sm" onClick={() => setShowForm(!showForm)}><Plus className="h-3 w-3" /> Novo Artigo</Button>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard title="Artigos" value={String(artigos.length)} icon={BookMarked} description={`${artigos.filter(a => a.status === "Publicado").length} publicados`} />
        <StatCard title="Visualizações" value="5.047" icon={Eye} description="Total mensal" />
        <StatCard title="Comentários" value="50" icon={MessageSquare} />
        <StatCard title="Engagement" value="+18%" icon={TrendingUp} />
      </div>

      {showForm && (
        <Card className="border-primary/20">
          <CardHeader><CardTitle className="text-base">Criar Novo Artigo</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div><label className="text-sm font-medium mb-1 block">Título</label><Input placeholder="Título do artigo" /></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="text-sm font-medium mb-1 block">Categoria</label>
                <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                  <option>Finanças</option><option>Fiscal</option><option>Facturação</option><option>RH</option><option>Tecnologia</option>
                </select></div>
              <div><label className="text-sm font-medium mb-1 block">Imagem de Capa</label><Input type="file" accept="image/*" /></div>
            </div>
            <div><label className="text-sm font-medium mb-1 block">Conteúdo</label>
              <textarea rows={8} className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm" placeholder="Escreva o conteúdo do artigo..." /></div>
            <div className="flex gap-3">
              <Button>Publicar</Button>
              <Button variant="outline">Guardar Rascunho</Button>
              <Button variant="ghost" onClick={() => setShowForm(false)}>Cancelar</Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader><CardTitle className="text-base">Artigos Publicados</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {artigos.map(a => (
              <div key={a.id} className="flex items-start gap-4 p-4 rounded-lg border hover:bg-muted/50">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-400 to-indigo-500">
                  <BookMarked className="h-6 w-6 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-sm">{a.titulo}</h3>
                      <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                        <span>Por {a.autor}</span>
                        <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {a.data}</span>
                        <Badge variant="outline" className="text-[10px]">{a.categoria}</Badge>
                      </div>
                    </div>
                    <Badge variant={a.status === "Publicado" ? "success" : "secondary"}>{a.status}</Badge>
                  </div>
                  <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Eye className="h-3 w-3" /> {a.views} visualizações</span>
                    <span className="flex items-center gap-1"><MessageSquare className="h-3 w-3" /> {a.comentarios} comentários</span>
                  </div>
                </div>
                <Button variant="ghost" size="sm" className="h-7"><Edit className="h-3 w-3" /></Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
