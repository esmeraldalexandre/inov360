"use client"

import { PageHeader } from "@/components/shared/page-header"
import { Card, CardContent } from "@/components/ui/card"
import { EmptyState } from "@/components/shared/empty-state"
import { Button } from "@/components/ui/button"
import { Plus, Wallet } from "lucide-react"

export default function FolhaPagamentoPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Folha de Pagamento" description="Processamento salarial com IRT e INSS">
        <Button><Plus className="h-4 w-4" /> Processar Mês</Button>
      </PageHeader>
      <Card>
        <CardContent className="p-6">
          <EmptyState
            icon={Wallet}
            title="Sem processamentos"
            description="Processe a folha de pagamento mensal. O IRT e INSS são calculados automaticamente conforme a legislação angolana."
            actionLabel="Processar Folha"
            onAction={() => {}}
          />
        </CardContent>
      </Card>
    </div>
  )
}
