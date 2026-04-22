"use client"

import { PageHeader } from "@/components/shared/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Plus, Award, Heart, Star, Trophy, Users, PartyPopper } from "lucide-react"

const activities = [
  { title: "Team Building — Passeio à Mussulo", date: "15/04/2026", type: "Lazer", participants: 24, status: "planned", icon: Users },
  { title: "Aniversariantes do Mês", date: "Abril 2026", type: "Celebração", participants: 3, status: "active", icon: PartyPopper },
  { title: "Programa Funcionário do Mês", date: "Mensal", type: "Reconhecimento", participants: 1, status: "active", icon: Trophy },
  { title: "Workshop: Gestão de Stress", date: "20/04/2026", type: "Formação", participants: 15, status: "planned", icon: Heart },
  { title: "Torneio de Futebol Inter-Departamentos", date: "25/04/2026", type: "Desporto", participants: 20, status: "planned", icon: Award },
  { title: "Programa de Mentoria", date: "Trimestral", type: "Desenvolvimento", participants: 8, status: "active", icon: Star },
]

const recognitions = [
  { employee: "Maria Santos", department: "Financeiro", award: "Funcionária do Mês — Março", date: "01/04/2026" },
  { employee: "Pedro Neto", department: "TI", award: "Inovação em Processo", date: "15/03/2026" },
  { employee: "José Ferreira", department: "Comercial", award: "Melhor Performance de Vendas Q1", date: "01/03/2026" },
]

export default function ActividadesMotivacionaisPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Actividades Motivacionais" description="Programas de motivação e bem-estar dos colaboradores">
        <Button><Plus className="h-4 w-4" /> Nova Actividade</Button>
      </PageHeader>

      {/* Activity Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {activities.map((act) => (
          <Card key={act.title} className="hover:shadow-md transition-shadow">
            <CardContent className="p-5">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                  <act.icon className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-semibold">{act.title}</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">{act.date}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant="secondary" className="text-xs">{act.type}</Badge>
                    <span className="text-xs text-muted-foreground">{act.participants} participantes</span>
                  </div>
                  <Badge variant={act.status === "active" ? "success" : "outline"} className="mt-2 text-xs">
                    {act.status === "active" ? "Em Curso" : "Planeada"}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Reconhecimentos */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Trophy className="h-5 w-5 text-warning" /> Quadro de Reconhecimentos
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recognitions.map((rec) => (
              <div key={rec.employee + rec.award} className="flex items-center gap-4 p-3 rounded-lg border hover:bg-muted/50">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-warning/10">
                  <Award className="h-5 w-5 text-warning" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold">{rec.employee}</p>
                  <p className="text-xs text-muted-foreground">{rec.department}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">{rec.award}</p>
                  <p className="text-xs text-muted-foreground">{rec.date}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
