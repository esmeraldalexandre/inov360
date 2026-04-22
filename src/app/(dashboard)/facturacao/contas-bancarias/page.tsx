"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { EmptyState } from "@/components/shared/empty-state"
import { getBankAccounts } from "@/lib/actions/bank-accounts"
import { formatKz } from "@/lib/utils/format-currency"
import { Plus, Landmark, Star } from "lucide-react"
import type { BankAccount } from "@/types"

export default function ContasBancariasPage() {
  const [accounts, setAccounts] = useState<BankAccount[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getBankAccounts().then((res) => {
      if (res.data) setAccounts(res.data)
      setLoading(false)
    })
  }, [])

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Contas Bancárias" description="Gestão de contas bancárias da empresa" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6"><div className="h-24 bg-muted rounded" /></CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Contas Bancárias" description="Gestão de contas bancárias da empresa">
        <Button asChild>
          <Link href="/facturacao/contas-bancarias/nova">
            <Plus className="h-4 w-4" /> Nova Conta
          </Link>
        </Button>
      </PageHeader>

      {accounts.length === 0 ? (
        <EmptyState
          icon={Landmark}
          title="Sem contas bancárias"
          description="Adicione as contas bancárias da sua empresa para controlar pagamentos e custos."
          actionLabel="Adicionar Conta"
          onAction={() => window.location.href = "/facturacao/contas-bancarias/nova"}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {accounts.map((account) => (
            <Link key={account.id} href={`/facturacao/contas-bancarias/${account.id}`}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                      <Landmark className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex gap-1">
                      {account.is_primary && (
                        <Badge variant="default" className="text-xs">
                          <Star className="h-3 w-3 mr-1" /> Principal
                        </Badge>
                      )}
                      <Badge variant={account.is_active ? "success" : "secondary"}>
                        {account.is_active ? "Activa" : "Inactiva"}
                      </Badge>
                    </div>
                  </div>
                  <h3 className="font-semibold">{account.bank_name}</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {account.account_type === "corrente" ? "Conta Corrente" :
                     account.account_type === "poupanca" ? "Poupança" : "Salários"}
                  </p>
                  {account.iban && (
                    <p className="text-xs text-muted-foreground mt-1 font-mono">
                      {account.iban}
                    </p>
                  )}
                  <div className="mt-4 pt-3 border-t">
                    <p className="text-xs text-muted-foreground">Saldo Actual</p>
                    <p className="text-xl font-bold">{formatKz(account.current_balance)}</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
