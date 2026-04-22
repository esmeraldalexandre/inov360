"use client"

import { PageHeader } from "@/components/shared/page-header"
import { Card, CardContent } from "@/components/ui/card"
import { EmptyState } from "@/components/shared/empty-state"
import { CalendarCheck } from "lucide-react"

export default function ActividadesPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Actividades" description="Chamadas, reuniões e tarefas agendadas" />
      <Card>
        <CardContent className="p-6">
          <EmptyState
            icon={CalendarCheck}
            title="Sem actividades"
            description="As actividades agendadas (chamadas, reuniões, tarefas) aparecerão aqui quando forem criadas nas oportunidades ou leads."
          />
        </CardContent>
      </Card>
    </div>
  )
}
