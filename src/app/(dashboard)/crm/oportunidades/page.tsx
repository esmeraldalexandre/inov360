"use client"

import { PageHeader } from "@/components/shared/page-header"
import { Card, CardContent } from "@/components/ui/card"
import { EmptyState } from "@/components/shared/empty-state"
import { Button } from "@/components/ui/button"
import { Plus, Handshake } from "lucide-react"

export default function OportunidadesPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Oportunidades" description="Negócios em curso no pipeline de vendas">
        <Button><Plus className="h-4 w-4" /> Nova Oportunidade</Button>
      </PageHeader>
      <Card>
        <CardContent className="p-6">
          <EmptyState
            icon={Handshake}
            title="Sem oportunidades"
            description="As oportunidades de negócio aparecerão aqui. Use o Pipeline para uma visão Kanban."
            actionLabel="Criar Oportunidade"
            onAction={() => {}}
          />
        </CardContent>
      </Card>
    </div>
  )
}
