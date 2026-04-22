"use client"

import { useEffect, useState } from "react"
import { PageHeader } from "@/components/shared/page-header"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { StatusBadge } from "@/components/shared/status-badge"
import { EmptyState } from "@/components/shared/empty-state"
import { getJournalEntries } from "@/lib/actions/journal-entries"
import { formatKz } from "@/lib/utils/format-currency"
import { formatDate } from "@/lib/utils/format-date"
import { FileSpreadsheet, ChevronDown, ChevronRight } from "lucide-react"

interface JournalEntryRow {
  id: string
  entry_number: string | null
  date: string
  description: string
  source_type: string | null
  status: string
  total_debit: number
  total_credit: number
  lines: {
    id: string
    debit: number
    credit: number
    description: string | null
    account: { code: string; name: string } | null
  }[]
}

const SOURCE_LABELS: Record<string, string> = {
  manual: "Manual",
  invoice: "Factura",
  payment: "Pagamento",
  payroll: "Salários",
}

export default function LancamentosPage() {
  const [entries, setEntries] = useState<JournalEntryRow[]>([])
  const [loading, setLoading] = useState(true)
  const [expandedEntry, setExpandedEntry] = useState<string | null>(null)

  useEffect(() => {
    getJournalEntries().then((res) => {
      if (res.data) setEntries(res.data as unknown as JournalEntryRow[])
      setLoading(false)
    })
  }, [])

  return (
    <div className="space-y-6">
      <PageHeader title="Lançamentos Contabilísticos" description="Todos os movimentos contabilísticos" />

      {!loading && entries.length === 0 ? (
        <EmptyState
          icon={FileSpreadsheet}
          title="Sem lançamentos"
          description="Os lançamentos são criados automaticamente quando emite facturas ou regista pagamentos."
        />
      ) : (
        <Card>
          <CardContent className="p-4">
            <div className="space-y-1">
              {entries.map((entry) => (
                <div key={entry.id} className="border rounded-md">
                  <div
                    className="flex items-center gap-3 p-3 cursor-pointer hover:bg-muted/50"
                    onClick={() => setExpandedEntry(expandedEntry === entry.id ? null : entry.id)}
                  >
                    {expandedEntry === entry.id ? (
                      <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
                    ) : (
                      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                    )}
                    <span className="text-sm text-muted-foreground w-24">{formatDate(entry.date)}</span>
                    <span className="text-sm font-medium flex-1">{entry.description}</span>
                    {entry.source_type && (
                      <Badge variant="outline" className="text-xs">
                        {SOURCE_LABELS[entry.source_type] || entry.source_type}
                      </Badge>
                    )}
                    <span className="text-sm font-medium w-32 text-right">{formatKz(entry.total_debit)}</span>
                    <StatusBadge status={entry.status} />
                  </div>

                  {expandedEntry === entry.id && entry.lines && entry.lines.length > 0 && (
                    <div className="border-t bg-muted/30 p-3">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="text-xs text-muted-foreground">
                            <th className="text-left pb-2 w-20">Conta</th>
                            <th className="text-left pb-2">Descrição</th>
                            <th className="text-right pb-2 w-32">Débito</th>
                            <th className="text-right pb-2 w-32">Crédito</th>
                          </tr>
                        </thead>
                        <tbody>
                          {entry.lines.map((line) => (
                            <tr key={line.id} className="border-t border-border/50">
                              <td className="py-1.5 font-mono text-xs">
                                {line.account?.code || "-"}
                              </td>
                              <td className="py-1.5">
                                {line.account?.name || line.description || "-"}
                              </td>
                              <td className="py-1.5 text-right">
                                {line.debit > 0 ? formatKz(line.debit) : "-"}
                              </td>
                              <td className="py-1.5 text-right">
                                {line.credit > 0 ? formatKz(line.credit) : "-"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
