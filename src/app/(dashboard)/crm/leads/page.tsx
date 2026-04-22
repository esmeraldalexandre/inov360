"use client"

import { PageHeader } from "@/components/shared/page-header"
import { Card, CardContent } from "@/components/ui/card"
import { EmptyState } from "@/components/shared/empty-state"
import { Button } from "@/components/ui/button"
import { Plus, UserPlus } from "lucide-react"

export default function LeadsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Leads" description="Potenciais clientes e oportunidades iniciais">
        <Button><Plus className="h-4 w-4" /> Novo Lead</Button>
      </PageHeader>
      <Card>
        <CardContent className="p-6">
          <EmptyState
            icon={UserPlus}
            title="Sem leads"
            description="Capture os seus primeiros leads. Quando qualificados, converta-os em oportunidades no pipeline."
            actionLabel="Criar Lead"
            onAction={() => {}}
          />
        </CardContent>
      </Card>
    </div>
  )
}
