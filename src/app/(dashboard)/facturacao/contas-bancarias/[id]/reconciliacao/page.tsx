"use client"

import { useEffect, useState, useCallback } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { getBankAccount, getBankTransactions, importBankStatement } from "@/lib/actions/bank-accounts"
import { getUnreconciledDocuments, reconcileTransaction, autoReconcile } from "@/lib/actions/reconciliation"
import { exportToPDF, exportToExcel } from "@/lib/utils/export"
import { formatKz } from "@/lib/utils/format-currency"
import { formatDate } from "@/lib/utils/format-date"
import { Landmark, Upload, Loader2, CheckCircle2, Link2, Zap, Download, ArrowUpCircle, ArrowDownCircle, X } from "lucide-react"
import type { BankAccount, BankTransaction } from "@/types"

interface Doc { id: string; number: string; total: number; amount_paid: number; issue_date?: string; created_at?: string; supplier?: { name: string } | null; customer?: { name: string } | null; reason?: string; requested_by_name?: string; total_estimated?: number }

export default function ReconciliacaoPage() {
  const params = useParams()
  const id = params.id as string
  const [account, setAccount] = useState<BankAccount | null>(null)
  const [transactions, setTransactions] = useState<BankTransaction[]>([])
  const [docs, setDocs] = useState<{ purchases: Doc[]; requisitions: Doc[]; invoices: Doc[] }>({ purchases: [], requisitions: [], invoices: [] })
  const [loading, setLoading] = useState(true)
  const [autoReconciling, setAutoReconciling] = useState(false)
  const [autoResult, setAutoResult] = useState<string | null>(null)
  const [importing, setImporting] = useState(false)
  const [importResult, setImportResult] = useState<string | null>(null)
  const [selectedTx, setSelectedTx] = useState<string | null>(null)
  const [reconciling, setReconciling] = useState(false)

  const loadData = useCallback(async () => {
    const [accRes, txRes, docsRes] = await Promise.all([
      getBankAccount(id),
      getBankTransactions(id),
      getUnreconciledDocuments(),
    ])
    if (accRes.data) setAccount(accRes.data)
    if (txRes.data) setTransactions(txRes.data as unknown as BankTransaction[])
    if (!docsRes.error) setDocs(docsRes as unknown as { purchases: Doc[]; requisitions: Doc[]; invoices: Doc[] })
    setLoading(false)
  }, [id])

  useEffect(() => { loadData() }, [loadData])

  async function handleAutoReconcile() {
    setAutoReconciling(true); setAutoResult(null)
    const result = await autoReconcile(id)
    if (result.error) setAutoResult("Erro: " + result.error)
    else setAutoResult(`${result.count} transacção(ões) reconciliada(s) automaticamente!`)
    setAutoReconciling(false)
    await loadData()
  }

  async function handleManualReconcile(docType: string, docId: string) {
    if (!selectedTx) return
    setReconciling(true)
    await reconcileTransaction(selectedTx, docType, docId)
    setSelectedTx(null)
    setReconciling(false)
    await loadData()
  }

  async function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setImporting(true); setImportResult(null)

    try {
      const isExcel = file.name.endsWith(".xlsx") || file.name.endsWith(".xls")
      if (isExcel) {
        const { read, utils } = await import("xlsx")
        const buffer = await file.arrayBuffer()
        const wb = read(buffer, { type: "array", cellDates: true })
        const sheet = wb.Sheets[wb.SheetNames[0]]
        const csv = utils.sheet_to_csv(sheet, { FS: ";" })
        const result = await importBankStatement(id, csv, "csv")
        if (result.error) setImportResult("Erro: " + result.error)
        else { setImportResult(`${result.count} transacções importadas!`); await loadData() }
      } else {
        const text = await file.text()
        const result = await importBankStatement(id, text, "csv")
        if (result.error) setImportResult("Erro: " + result.error)
        else { setImportResult(`${result.count} transacções importadas!`); await loadData() }
      }
    } catch (err) {
      setImportResult(`Erro: ${err instanceof Error ? err.message : "formato inválido"}`)
    }
    setImporting(false)
  }

  function handleExportExtrato() {
    if (!account) return
    let saldo = account.opening_balance || 0
    exportToPDF({
      title: `Extrato Bancário — ${account.bank_name}`,
      subtitle: `IBAN: ${account.iban || "N/A"} | Saldo Actual: ${formatKz(account.current_balance)}`,
      headers: ["Data", "Descrição", "Referência", "Valor", "Saldo", "Reconciliado"],
      rows: [...transactions].reverse().map(t => {
        const valor = t.type === "credit" ? t.amount : -t.amount
        saldo += valor
        return [
          formatDate(t.date),
          t.description || "-",
          t.reference || "-",
          (valor >= 0 ? "+" : "") + formatKz(valor),
          formatKz(saldo),
          t.reconciled ? "Sim" : "Não",
        ]
      }),
      totals: ["", "", "Saldo Final", "", formatKz(account.current_balance), ""],
      filename: `Extrato_${account.bank_name.replace(/\s/g, "_")}_${new Date().toISOString().slice(0, 10)}`,
      orientation: "landscape",
    })
  }

  function handleExportExcel() {
    if (!account) return
    let saldo = account.opening_balance || 0
    exportToExcel({
      title: `Extrato Bancário — ${account.bank_name}`,
      headers: ["Data", "Descrição", "Referência", "Débito (-)", "Crédito (+)", "Saldo", "Reconciliado"],
      rows: [...transactions].reverse().map(t => {
        const debito = t.type === "debit" ? -t.amount : 0
        const credito = t.type === "credit" ? t.amount : 0
        saldo += credito + debito
        return [
          t.date,
          t.description || "",
          t.reference || "",
          debito !== 0 ? debito : "",
          credito !== 0 ? credito : "",
          saldo,
          t.reconciled ? "Sim" : "Não",
        ]
      }),
      totals: ["", "", "Saldo Final", "", "", account.current_balance, ""],
      filename: `Extrato_${account.bank_name.replace(/\s/g, "_")}_${new Date().toISOString().slice(0, 10)}`,
    })
  }

  if (loading || !account) {
    return <div className="space-y-6"><PageHeader title="Reconciliação Bancária" description="A carregar..." /></div>
  }

  const unreconciledTx = transactions.filter(t => !t.reconciled)
  const reconciledTx = transactions.filter(t => t.reconciled)

  return (
    <div className="space-y-5">
      <PageHeader title="Reconciliação Bancária" description={`${account.bank_name} — IBAN: ${account.iban || "N/A"}`}>
        <Button variant="outline" size="sm" onClick={handleExportExtrato}><Download className="h-3 w-3" /> PDF</Button>
        <Button variant="outline" size="sm" onClick={handleExportExcel}><Download className="h-3 w-3" /> Excel</Button>
        <Button size="sm" onClick={handleAutoReconcile} disabled={autoReconciling}>
          {autoReconciling ? <Loader2 className="h-3 w-3 animate-spin" /> : <Zap className="h-3 w-3" />}
          {autoReconciling ? "A reconciliar..." : "Reconciliação Automática"}
        </Button>
      </PageHeader>

      {autoResult && <div className={"rounded-md p-3 text-sm " + (autoResult.startsWith("Erro") ? "bg-destructive/10 text-destructive" : "bg-green-50 text-green-700 border border-green-200")}>{autoResult}</div>}

      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard title="Total Transacções" value={String(transactions.length)} icon={Landmark} />
        <StatCard title="Reconciliadas" value={String(reconciledTx.length)} icon={CheckCircle2} />
        <StatCard title="Por Reconciliar" value={String(unreconciledTx.length)} icon={ArrowUpCircle} description={unreconciledTx.length > 0 ? "Requer atenção" : "Tudo OK"} />
        <StatCard title="Saldo" value={formatKz(account.current_balance)} icon={Landmark} />
      </div>

      {/* Import */}
      <Card className="border-dashed">
        <CardContent className="p-4 flex items-center gap-4">
          <Upload className="h-5 w-5 text-muted-foreground shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-medium">Importar Extrato Bancário</p>
            <p className="text-xs text-muted-foreground">Aceita Excel (.xlsx) ou CSV. Colunas: data, descrição, valor, referência</p>
          </div>
          <input type="file" accept=".csv,.txt,.xlsx,.xls" onChange={handleImportFile} disabled={importing} className="text-xs file:mr-2 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-xs file:bg-primary file:text-primary-foreground file:cursor-pointer" />
          {importing && <Loader2 className="h-4 w-4 animate-spin" />}
        </CardContent>
        {importResult && <div className={"px-4 pb-3 text-xs " + (importResult.startsWith("Erro") ? "text-destructive" : "text-green-600")}>{importResult}</div>}
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Unreconciled Transactions */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Transacções por Reconciliar ({unreconciledTx.length})</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {unreconciledTx.length === 0 ? (
              <p className="p-6 text-sm text-muted-foreground text-center">Todas as transacções estão reconciliadas.</p>
            ) : (
              <div className="divide-y max-h-[500px] overflow-y-auto">
                {unreconciledTx.map(tx => (
                  <div key={tx.id} className={"flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors " + (selectedTx === tx.id ? "bg-primary/5 border-l-2 border-primary" : "hover:bg-muted/50")} onClick={() => setSelectedTx(selectedTx === tx.id ? null : tx.id)}>
                    <div className={"flex h-8 w-8 shrink-0 items-center justify-center rounded-full " + (tx.type === "credit" ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600")}>
                      {tx.type === "credit" ? <ArrowUpCircle className="h-4 w-4" /> : <ArrowDownCircle className="h-4 w-4" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{tx.description || "Sem descrição"}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(tx.date)} {tx.reference ? `| ${tx.reference}` : ""}</p>
                    </div>
                    <span className={"text-sm font-semibold " + (tx.type === "credit" ? "text-green-600" : "text-red-600")}>
                      {tx.type === "credit" ? "+" : "-"}{formatKz(tx.amount)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Documents to match */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">
              {selectedTx ? "Seleccione o documento para reconciliar" : "Documentos Pendentes"}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {!selectedTx ? (
              <p className="p-6 text-sm text-muted-foreground text-center">Seleccione uma transacção à esquerda para reconciliar manualmente.</p>
            ) : (
              <div className="max-h-[500px] overflow-y-auto">
                {/* Purchase Invoices */}
                {docs.purchases.length > 0 && <>
                  <div className="px-4 py-2 bg-muted/30 text-xs font-semibold text-muted-foreground">Facturas de Compra</div>
                  {docs.purchases.map(p => (
                    <div key={p.id} className="flex items-center gap-3 px-4 py-3 border-b hover:bg-muted/50 cursor-pointer" onClick={() => handleManualReconcile("purchase_invoice", p.id)}>
                      <div className="flex-1">
                        <p className="text-sm font-medium">{p.number}</p>
                        <p className="text-xs text-muted-foreground">{(p.supplier as { name: string } | null)?.name || "-"}</p>
                      </div>
                      <span className="text-sm font-medium text-red-600">{formatKz(p.total - (p.amount_paid || 0))}</span>
                      <Button size="sm" variant="ghost" className="h-7 text-xs" disabled={reconciling}><Link2 className="h-3 w-3" /> Reconciliar</Button>
                    </div>
                  ))}
                </>}

                {/* Requisitions */}
                {docs.requisitions.length > 0 && <>
                  <div className="px-4 py-2 bg-muted/30 text-xs font-semibold text-muted-foreground">Requisições Internas</div>
                  {docs.requisitions.map(r => (
                    <div key={r.id} className="flex items-center gap-3 px-4 py-3 border-b hover:bg-muted/50 cursor-pointer" onClick={() => handleManualReconcile("requisition", r.id)}>
                      <div className="flex-1">
                        <p className="text-sm font-medium">{r.number}</p>
                        <p className="text-xs text-muted-foreground">{r.reason || r.requested_by_name || "-"}</p>
                      </div>
                      <span className="text-sm font-medium">{formatKz(r.total_estimated || 0)}</span>
                      <Button size="sm" variant="ghost" className="h-7 text-xs" disabled={reconciling}><Link2 className="h-3 w-3" /> Reconciliar</Button>
                    </div>
                  ))}
                </>}

                {/* Sales Invoices */}
                {docs.invoices.length > 0 && <>
                  <div className="px-4 py-2 bg-muted/30 text-xs font-semibold text-muted-foreground">Facturas de Venda</div>
                  {docs.invoices.map(inv => (
                    <div key={inv.id} className="flex items-center gap-3 px-4 py-3 border-b hover:bg-muted/50 cursor-pointer" onClick={() => handleManualReconcile("invoice", inv.id)}>
                      <div className="flex-1">
                        <p className="text-sm font-medium">{inv.number}</p>
                        <p className="text-xs text-muted-foreground">{(inv.customer as { name: string } | null)?.name || "-"}</p>
                      </div>
                      <span className="text-sm font-medium text-green-600">{formatKz(inv.total - (inv.amount_paid || 0))}</span>
                      <Button size="sm" variant="ghost" className="h-7 text-xs" disabled={reconciling}><Link2 className="h-3 w-3" /> Reconciliar</Button>
                    </div>
                  ))}
                </>}

                {docs.purchases.length === 0 && docs.requisitions.length === 0 && docs.invoices.length === 0 && (
                  <p className="p-6 text-sm text-muted-foreground text-center">Sem documentos pendentes para reconciliar.</p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Reconciled list */}
      {reconciledTx.length > 0 && <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Transacções Reconciliadas ({reconciledTx.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b bg-muted/30 text-left">
                <th className="p-3 font-medium text-muted-foreground">Data</th>
                <th className="p-3 font-medium text-muted-foreground">Descrição</th>
                <th className="p-3 font-medium text-muted-foreground">Referência</th>
                <th className="p-3 font-medium text-muted-foreground text-right">Valor</th>
                <th className="p-3 font-medium text-muted-foreground text-center">Tipo Doc.</th>
                <th className="p-3 font-medium text-muted-foreground text-center">Estado</th>
              </tr></thead>
              <tbody>
                {reconciledTx.map(tx => (
                  <tr key={tx.id} className="border-b last:border-0 hover:bg-muted/50">
                    <td className="p-3 text-muted-foreground">{formatDate(tx.date)}</td>
                    <td className="p-3">{tx.description || "-"}</td>
                    <td className="p-3 text-muted-foreground text-xs">{tx.reference || "-"}</td>
                    <td className={"p-3 text-right font-medium " + (tx.type === "credit" ? "text-green-600" : "text-red-600")}>
                      {tx.type === "credit" ? "+" : "-"}{formatKz(tx.amount)}
                    </td>
                    <td className="p-3 text-center"><Badge variant="outline" className="text-xs">{tx.reconciled_with_type || "—"}</Badge></td>
                    <td className="p-3 text-center"><Badge variant="success" className="text-xs">Reconciliado</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>}
    </div>
  )
}
