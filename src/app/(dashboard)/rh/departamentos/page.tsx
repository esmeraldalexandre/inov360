"use client"

import { PageHeader } from "@/components/shared/page-header"
import { Card, CardContent } from "@/components/ui/card"
import { EmptyState } from "@/components/shared/empty-state"
import { Button } from "@/components/ui/button"
import { Plus, Building2 } from "lucide-react"

export default function DepartamentosPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Departamentos" description="Estrutura organizacional da empresa">
        <Button><Plus className="h-4 w-4" /> Novo Departamento</Button>
      </PageHeader>
      <Card>
        <CardContent className="p-6">
          <EmptyState
            icon={Building2}
            title="Sem departamentos"
            description="Crie os departamentos da sua empresa para organizar os funcionários."
            actionLabel="Criar Departamento"
            onAction={() => {}}
          />
        </CardContent>
      </Card>
    </div>
  )
}
