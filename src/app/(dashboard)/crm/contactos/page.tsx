"use client"

import { PageHeader } from "@/components/shared/page-header"
import { Card, CardContent } from "@/components/ui/card"
import { EmptyState } from "@/components/shared/empty-state"
import { Button } from "@/components/ui/button"
import { Plus, Phone } from "lucide-react"

export default function ContactosPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Contactos" description="Base de dados centralizada de contactos">
        <Button><Plus className="h-4 w-4" /> Novo Contacto</Button>
      </PageHeader>
      <Card>
        <CardContent className="p-6">
          <EmptyState
            icon={Phone}
            title="Sem contactos"
            description="Adicione os seus contactos comerciais para associar a leads e oportunidades."
            actionLabel="Adicionar Contacto"
            onAction={() => {}}
          />
        </CardContent>
      </Card>
    </div>
  )
}
