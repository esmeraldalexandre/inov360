"use client"

import { PageHeader } from "@/components/shared/page-header"
import { Card, CardContent } from "@/components/ui/card"
import { EmptyState } from "@/components/shared/empty-state"
import { Button } from "@/components/ui/button"
import { Plus, UserCog } from "lucide-react"

export default function FuncionariosPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Funcionários" description="Gestão de funcionários da empresa">
        <Button><Plus className="h-4 w-4" /> Novo Funcionário</Button>
      </PageHeader>
      <Card>
        <CardContent className="p-6">
          <EmptyState
            icon={UserCog}
            title="Sem funcionários registados"
            description="Adicione os funcionários da empresa com dados pessoais, contratuais e bancários."
            actionLabel="Adicionar Funcionário"
            onAction={() => {}}
          />
        </CardContent>
      </Card>
    </div>
  )
}
