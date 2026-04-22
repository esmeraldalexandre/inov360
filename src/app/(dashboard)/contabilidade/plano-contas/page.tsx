"use client"

import { useEffect, useState } from "react"
import { PageHeader } from "@/components/shared/page-header"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { EmptyState } from "@/components/shared/empty-state"
import { getAccounts, seedChartOfAccounts } from "@/lib/actions/journal-entries"
import { BookOpen, Loader2, ChevronRight, ChevronDown } from "lucide-react"
import type { Account } from "@/types"

const TYPE_LABELS: Record<string, string> = {
  asset: "Activo",
  liability: "Passivo",
  equity: "Capital Próprio",
  revenue: "Rendimento",
  expense: "Gasto",
}

const TYPE_COLORS: Record<string, "default" | "secondary" | "success" | "warning" | "destructive"> = {
  asset: "default",
  liability: "warning",
  equity: "secondary",
  revenue: "success",
  expense: "destructive",
}

export default function PlanoContasPage() {
  const [accounts, setAccounts] = useState<Account[]>([])
  const [loading, setLoading] = useState(true)
  const [seeding, setSeeding] = useState(false)
  const [expanded, setExpanded] = useState<Set<string>>(new Set(["1", "2", "3", "4", "5", "6", "7"]))

  useEffect(() => {
    loadAccounts()
  }, [])

  async function loadAccounts() {
    const res = await getAccounts()
    if (res.data) setAccounts(res.data)
    setLoading(false)
  }

  async function handleSeed() {
    setSeeding(true)
    await seedChartOfAccounts()
    await loadAccounts()
    setSeeding(false)
  }

  function toggleExpand(code: string) {
    const next = new Set(expanded)
    if (next.has(code)) next.delete(code)
    else next.add(code)
    setExpanded(next)
  }

  function renderTree(parentCode: string | null, level: number): React.ReactNode {
    const children = accounts.filter((a) => a.parent_code === parentCode)
    if (children.length === 0) return null

    return children.map((account) => {
      const hasChildren = accounts.some((a) => a.parent_code === account.code)
      const isExpanded = expanded.has(account.code)

      return (
        <div key={account.code}>
          <div
            className={`flex items-center gap-2 py-2 px-3 hover:bg-muted/50 rounded-sm cursor-pointer`}
            style={{ paddingLeft: `${level * 20 + 12}px` }}
            onClick={() => hasChildren && toggleExpand(account.code)}
          >
            {hasChildren ? (
              isExpanded ? <ChevronDown className="h-3 w-3 shrink-0" /> : <ChevronRight className="h-3 w-3 shrink-0" />
            ) : (
              <span className="w-3" />
            )}
            <span className="font-mono text-xs text-muted-foreground w-12">{account.code}</span>
            <span className={`text-sm flex-1 ${account.is_group ? "font-semibold" : ""}`}>
              {account.name}
            </span>
            <Badge variant={TYPE_COLORS[account.type]} className="text-[10px]">
              {TYPE_LABELS[account.type]}
            </Badge>
          </div>
          {hasChildren && isExpanded && renderTree(account.code, level + 1)}
        </div>
      )
    })
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Plano de Contas" description="PGCA - Plano Geral de Contabilidade Angolano" />
        <Card><CardContent className="p-6"><div className="h-64 animate-pulse bg-muted rounded" /></CardContent></Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Plano de Contas" description="PGCA - Plano Geral de Contabilidade Angolano">
        {accounts.length === 0 && (
          <Button onClick={handleSeed} disabled={seeding}>
            {seeding && <Loader2 className="h-4 w-4 animate-spin" />}
            {seeding ? "A configurar..." : "Configurar PGCA"}
          </Button>
        )}
      </PageHeader>

      {accounts.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="Plano de contas não configurado"
          description="Configure o Plano Geral de Contabilidade Angolano (PGCA) para começar a usar a contabilidade."
          actionLabel="Configurar PGCA"
          onAction={handleSeed}
        />
      ) : (
        <Card>
          <CardContent className="p-2">
            {renderTree(null, 0)}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
