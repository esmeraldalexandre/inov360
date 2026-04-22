"use client"

import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { MessageSquare, Plus, ThumbsUp, MessageCircle, HelpCircle, Pin, Search } from "lucide-react"

const topicos = [
  { id: "1", titulo: "Como emitir factura com IVA isento?", autor: "João Silva", categoria: "Facturação", respostas: 8, views: 245, ultima: "Há 2 horas", pinned: true },
  { id: "2", titulo: "Qual o prazo de entrega do IRT à AGT?", autor: "Maria Santos", categoria: "Fiscal", respostas: 5, views: 180, ultima: "Há 5 horas" },
  { id: "3", titulo: "Conciliação bancária automática — como usar", autor: "Pedro Neto", categoria: "Tesouraria", respostas: 12, views: 420, ultima: "Ontem" },
  { id: "4", titulo: "Exportar relatório em PDF — passo-a-passo", autor: "Ana Costa", categoria: "Relatórios", respostas: 3, views: 95, ultima: "Ontem" },
  { id: "5", titulo: "Integração com bancos angolanos — dúvidas", autor: "José Ferreira", categoria: "Tesouraria", respostas: 15, views: 560, ultima: "2 dias" },
]

const categorias = [
  { nome: "Facturação", cor: "bg-blue-500", topicos: 42 },
  { nome: "Fiscal", cor: "bg-green-500", topicos: 28 },
  { nome: "Tesouraria", cor: "bg-purple-500", topicos: 35 },
  { nome: "Relatórios", cor: "bg-orange-500", topicos: 18 },
  { nome: "RH", cor: "bg-pink-500", topicos: 22 },
  { nome: "Geral", cor: "bg-slate-500", topicos: 56 },
]

export default function ForumPage() {
  return (
    <div className="space-y-4">
      <PageHeader title="Fórum / FAQ" description="Perguntas, respostas e discussões da comunidade">
        <Button size="sm"><Plus className="h-3 w-3" /> Novo Tópico</Button>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard title="Tópicos" value="201" icon={MessageSquare} />
        <StatCard title="Respostas" value="1.450" icon={MessageCircle} />
        <StatCard title="Membros" value="89" icon={HelpCircle} description="Activos este mês" />
        <StatCard title="Perguntas Resolvidas" value="87%" icon={ThumbsUp} />
      </div>

      <div className="flex items-center justify-between">
        <div className="relative w-80">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Procurar tópicos..." className="pl-9 h-9" />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader><CardTitle className="text-base">Tópicos Recentes</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-3">
                {topicos.map(t => (
                  <div key={t.id} className="flex items-start gap-3 p-3 rounded-lg border hover:bg-muted/50 cursor-pointer">
                    <Avatar className="h-10 w-10"><AvatarFallback className="bg-primary text-primary-foreground text-xs">{t.autor.charAt(0)}</AvatarFallback></Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        {t.pinned && <Pin className="h-3 w-3 text-yellow-600" />}
                        <h3 className="font-semibold text-sm">{t.titulo}</h3>
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                        <span>{t.autor}</span>
                        <Badge variant="outline" className="text-[10px]">{t.categoria}</Badge>
                        <span>{t.ultima}</span>
                      </div>
                    </div>
                    <div className="text-right text-xs">
                      <p className="font-semibold">{t.respostas}</p>
                      <p className="text-muted-foreground">respostas</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardHeader><CardTitle className="text-base">Categorias</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-2">
                {categorias.map(c => (
                  <div key={c.nome} className="flex items-center gap-3 p-2 rounded-lg border hover:bg-muted/50 cursor-pointer">
                    <div className={"h-3 w-3 rounded-full " + c.cor} />
                    <span className="text-sm font-medium flex-1">{c.nome}</span>
                    <span className="text-xs text-muted-foreground">{c.topicos}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
