"use client"

import { useEffect, useState } from "react"
import { PageHeader } from "@/components/shared/page-header"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { EmptyState } from "@/components/shared/empty-state"
import { getPayments } from "@/lib/actions/payments"
import { formatKz } from "@/lib/utils/format-currency"
import { formatDate } from "@/lib/utils/format-date"
import { exportToPDF, exportToExcel } from "@/lib/utils/export"
import { CreditCard, Download } from "lucide-react"

interface PaymentRow {
  id: string
  amount: number
  payment_date: string
  payment_method: string | null
  reference: string | null
  type: string
  invoice: { number: string; total: number; customer: { name: string } } | null
  bank_account: { bank_name: string; account_number: string | null } | null
}

const METHOD_LABELS: Record<string, string> = {
  transferencia: "Transferência",
  numerario: "Numerário",
  cheque: "Cheque",
  multicaixa: "Multicaixa",
  tpa: "TPA",
}

export default function PagamentosPage() {
  const [payments, setPayments] = useState<PaymentRow[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getPayments().then((res) => {
      if (res.data) setPayments(res.data as unknown as PaymentRow[])
      setLoading(false)
    })
  }, [])

  return (
    <div className="space-y-6">
      <PageHeader title="Pagamentos" description="Pagamentos recebidos e efectuados">
        <Button variant="outline" size="sm" onClick={() => exportToPDF({ title: "Lista de Pagamentos", headers: ["Data","Referência","Cliente/Factura","Banco","Método","Valor"], rows: payments.map(p=>[formatDate(p.payment_date),p.reference||"-",p.invoice?.customer?.name||"-",p.bank_account?.bank_name||"-",METHOD_LABELS[p.payment_method||""]||"-","+"+formatKz(p.amount)]), filename: `Pagamentos_${new Date().toISOString().slice(0,10)}`, orientation: "landscape" })}><Download className="h-3 w-3" /> PDF</Button>
        <Button variant="outline" size="sm" onClick={() => exportToExcel({ title: "Lista de Pagamentos", headers: ["Data","Referência","Cliente","Factura","Banco","Método","Valor"], rows: payments.map(p=>[p.payment_date,p.reference||"",p.invoice?.customer?.name||"",p.invoice?.number||"",p.bank_account?.bank_name||"",p.payment_method||"",p.amount]), filename: `Pagamentos_${new Date().toISOString().slice(0,10)}` })}><Download className="h-3 w-3" /> Excel</Button>
      </PageHeader>

      {!loading && payments.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title="Sem pagamentos"
          description="Os pagamentos aparecerão aqui quando forem registados nas facturas."
        />
      ) : (
        <Card>
          <CardContent className="p-4">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left">
                    <th className="pb-3 font-medium text-muted-foreground">Data</th>
                    <th className="pb-3 font-medium text-muted-foreground">Referência</th>
                    <th className="pb-3 font-medium text-muted-foreground">Cliente / Factura</th>
                    <th className="pb-3 font-medium text-muted-foreground">Banco</th>
                    <th className="pb-3 font-medium text-muted-foreground text-center">Método</th>
                    <th className="pb-3 font-medium text-muted-foreground text-right">Valor</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((p) => (
                    <tr key={p.id} className="border-b last:border-0 hover:bg-muted/50">
                      <td className="py-3 text-muted-foreground">{formatDate(p.payment_date)}</td>
                      <td className="py-3 font-medium">{p.reference || "-"}</td>
                      <td className="py-3">
                        {p.invoice ? (
                          <div>
                            <p className="font-medium">{p.invoice.customer?.name}</p>
                            <p className="text-xs text-muted-foreground">{p.invoice.number}</p>
                          </div>
                        ) : "-"}
                      </td>
                      <td className="py-3 text-muted-foreground">
                        {p.bank_account?.bank_name || "-"}
                      </td>
                      <td className="py-3 text-center">
                        <Badge variant="secondary">
                          {METHOD_LABELS[p.payment_method || ""] || p.payment_method || "-"}
                        </Badge>
                      </td>
                      <td className="py-3 text-right font-semibold text-success">
                        +{formatKz(p.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
