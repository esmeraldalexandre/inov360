"use client"

import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { GraduationCap, Plus, Users, Clock, PlayCircle, CheckCircle2, Star } from "lucide-react"
import { useState } from "react"

const cursos = [
  { id: "1", titulo: "Introdução à Facturação Electrónica AGT", formador: "Esmeralda Alexandre", duracao: "4h 30min", alunos: 45, progresso: 85, categoria: "Facturação", nivel: "Básico" },
  { id: "2", titulo: "Gestão Financeira para PMEs", formador: "Admin", duracao: "8h", alunos: 32, progresso: 60, categoria: "Finanças", nivel: "Intermédio" },
  { id: "3", titulo: "Contabilidade Angolana — PGCA", formador: "Admin", duracao: "12h", alunos: 28, progresso: 45, categoria: "Contabilidade", nivel: "Avançado" },
  { id: "4", titulo: "Gestão de Recursos Humanos", formador: "Esmeralda Alexandre", duracao: "6h", alunos: 38, progresso: 72, categoria: "RH", nivel: "Intermédio" },
  { id: "5", titulo: "IRT e INSS — Cálculos e Declarações", formador: "Admin", duracao: "3h", alunos: 52, progresso: 90, categoria: "Fiscal", nivel: "Básico" },
  { id: "6", titulo: "Inteligência Artificial nos Negócios", formador: "Admin", duracao: "5h", alunos: 18, progresso: 25, categoria: "Tecnologia", nivel: "Avançado" },
]

const nivelColors: Record<string, "default" | "warning" | "destructive"> = { "Básico": "default", "Intermédio": "warning", "Avançado": "destructive" }

export default function ElearningPage() {
  const [tab, setTab] = useState("cursos")

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-1 border-b pb-2">
        <h1 className="text-lg font-semibold mr-4">e-Learning</h1>
        <button onClick={() => setTab("cursos")} className={"px-3 py-1.5 rounded-md text-sm cursor-pointer " + (tab === "cursos" ? "bg-muted font-medium" : "hover:bg-muted/50 text-muted-foreground")}>Cursos</button>
        <button onClick={() => setTab("alunos")} className={"px-3 py-1.5 rounded-md text-sm cursor-pointer " + (tab === "alunos" ? "bg-muted font-medium" : "hover:bg-muted/50 text-muted-foreground")}>Alunos</button>
        <button onClick={() => setTab("certificados")} className={"px-3 py-1.5 rounded-md text-sm cursor-pointer " + (tab === "certificados" ? "bg-muted font-medium" : "hover:bg-muted/50 text-muted-foreground")}>Certificados</button>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard title="Cursos" value={String(cursos.length)} icon={GraduationCap} />
        <StatCard title="Alunos Inscritos" value="213" icon={Users} description="+12 este mês" />
        <StatCard title="Horas de Conteúdo" value="38h 30min" icon={Clock} />
        <StatCard title="Taxa Conclusão" value="68%" icon={CheckCircle2} />
      </div>

      {tab === "cursos" && (
        <div>
          <div className="flex justify-end mb-3">
            <Button size="sm"><Plus className="h-3 w-3" /> Criar Curso</Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cursos.map(c => (
              <Card key={c.id} className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-0">
                  <div className="aspect-video bg-gradient-to-br from-teal-500 to-green-500 rounded-t-lg flex items-center justify-center relative">
                    <GraduationCap className="h-16 w-16 text-white/90" />
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 bg-black/40 transition-opacity rounded-t-lg">
                      <PlayCircle className="h-16 w-16 text-white" />
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="outline" className="text-[10px]">{c.categoria}</Badge>
                      <Badge variant={nivelColors[c.nivel] || "default"} className="text-[10px]">{c.nivel}</Badge>
                    </div>
                    <h3 className="font-semibold text-sm leading-tight mb-1">{c.titulo}</h3>
                    <p className="text-xs text-muted-foreground">Por {c.formador}</p>
                    <div className="flex items-center gap-3 mt-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {c.duracao}</span>
                      <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {c.alunos}</span>
                      <span className="flex items-center gap-1"><Star className="h-3 w-3 text-yellow-500" /> 4.8</span>
                    </div>
                    <div className="mt-3">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-muted-foreground">Progresso</span>
                        <span className="font-medium">{c.progresso}%</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-muted">
                        <div className="h-full rounded-full bg-gradient-to-r from-teal-500 to-green-500" style={{ width: `${c.progresso}%` }} />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === "alunos" && (
        <Card>
          <CardHeader><CardTitle className="text-base">Alunos Inscritos</CardTitle></CardHeader>
          <CardContent>
            <table className="w-full text-sm">
              <thead><tr className="border-b bg-muted/30 text-left">
                <th className="p-3 font-medium text-muted-foreground">Nome</th>
                <th className="p-3 font-medium text-muted-foreground">Cursos Inscritos</th>
                <th className="p-3 font-medium text-muted-foreground">Concluídos</th>
                <th className="p-3 font-medium text-muted-foreground text-right">Progresso Médio</th>
              </tr></thead>
              <tbody>
                {[
                  { nome: "Maria Santos", inscritos: 4, concluidos: 3, progresso: 85 },
                  { nome: "José Ferreira", inscritos: 6, concluidos: 2, progresso: 45 },
                  { nome: "Ana Costa", inscritos: 3, concluidos: 3, progresso: 100 },
                  { nome: "Pedro Neto", inscritos: 5, concluidos: 4, progresso: 92 },
                ].map(a => (
                  <tr key={a.nome} className="border-b last:border-0 hover:bg-muted/50">
                    <td className="p-3 font-medium">{a.nome}</td>
                    <td className="p-3">{a.inscritos}</td>
                    <td className="p-3">{a.concluidos}</td>
                    <td className="p-3 text-right">
                      <Badge variant={a.progresso >= 80 ? "success" : "warning"}>{a.progresso}%</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {tab === "certificados" && (
        <Card>
          <CardHeader><CardTitle className="text-base">Certificados Emitidos</CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground text-center py-8">Os certificados são emitidos automaticamente aos alunos que concluem 100% de um curso.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
