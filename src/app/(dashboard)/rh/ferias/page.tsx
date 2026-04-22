"use client"

import { PageHeader } from "@/components/shared/page-header"
import { Card, CardContent } from "@/components/ui/card"
import { EmptyState } from "@/components/shared/empty-state"
import { CalendarDays } from "lucide-react"

export default function FeriasPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Férias" description="Pedidos de férias e ausências" />
      <Card>
        <CardContent className="p-6">
          <EmptyState
            icon={CalendarDays}
            title="Sem pedidos de férias"
            description="Os pedidos de férias dos funcionários aparecerão aqui para aprovação."
          />
        </CardContent>
      </Card>
    </div>
  )
}
