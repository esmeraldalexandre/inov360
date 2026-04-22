"use client"

import { PageHeader } from "@/components/shared/page-header"
import { Card, CardContent } from "@/components/ui/card"
import { EmptyState } from "@/components/shared/empty-state"
import { Button } from "@/components/ui/button"
import { Plus, ShoppingCart } from "lucide-react"

export default function EncomendasPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Encomendas" description="Gestão de encomendas de venda">
        <Button><Plus className="h-4 w-4" /> Nova Encomenda</Button>
      </PageHeader>
      <Card>
        <CardContent className="p-6">
          <EmptyState
            icon={ShoppingCart}
            title="Sem encomendas"
            description="As encomendas de venda aparecerão aqui. Crie uma encomenda a partir de um orçamento aceite."
            actionLabel="Criar Encomenda"
            onAction={() => {}}
          />
        </CardContent>
      </Card>
    </div>
  )
}
