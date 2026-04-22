"use client"

import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { EmptyState } from "@/components/shared/empty-state"
import { Plus, Receipt } from "lucide-react"

export default function OrcamentosPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Orçamentos" description="Crie e gerencie orçamentos para os seus clientes">
        <Button><Plus className="h-4 w-4" /> Novo Orçamento</Button>
      </PageHeader>
      <Card>
        <CardContent className="p-6">
          <EmptyState
            icon={Receipt}
            title="Sem orçamentos"
            description="Crie o seu primeiro orçamento. Pode convertê-lo em factura quando for aceite pelo cliente."
            actionLabel="Criar Orçamento"
            onAction={() => {}}
          />
        </CardContent>
      </Card>
    </div>
  )
}
