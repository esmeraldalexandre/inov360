"use client"

import { useEffect, useState, useCallback } from "react"
import { useParams, useRouter } from "next/navigation"
import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { getBankAccount, getBankTransactions, importBankStatement, deleteBankAccount, clearDuplicateTransactions, clearAllTransactions } from "@/lib/actions/bank-accounts"
import { formatKz } from "@/lib/utils/format-currency"
import { formatDate } from "@/lib/utils/format-date"
import { Landmark, Upload, ArrowUpCircle, ArrowDownCircle, Loader2, CheckCircle2, Trash2, ChevronLeft, ChevronRight, Copy } from "lucide-react"
import type { BankAccount, BankTransaction } from "@/types"

export default function ContaBancariaDetalhePage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string
  const [account, setAccount] = useState<BankAccount | null>(null)
  const [transactions, setTransactions] = useState<BankTransaction[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const perPage = 30
  const [importing, setImporting] = useState(false)
  const [importResult, setImportResult] = useState<string | null>(null)
  const [showImport, setShowImport] = useState(false)
  const [colMapping, setColMapping] = useState<{date:number;desc:number;value:number;ref:number}>({date:0,desc:1,value:2,ref:3})
  const [showColMapping, setShowColMapping] = useState(false)
  const [detectedHeaders, setDetectedHeaders] = useState<string[]>([])
  const [importProgress, setImportProgress] = useState("")

  const loadData = useCallback(async () => {
    const [accRes, txRes] = await Promise.all([
      getBankAccount(id),
      getBankTransactions(id),
    ])
    if (accRes.data) setAccount(accRes.data)
    if (txRes.data) setTransactions(txRes.data as unknown as BankTransaction[])
    setLoading(false)
  }, [id])

  useEffect(() => { loadData() }, [loadData])

  function excelDateToISO(serial: number): string {
    const epoch = new Date(1899, 11, 30)
    const d = new Date(epoch.getTime() + serial * 86400000)
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`
  }

  function safeDateStr(val: unknown): string {
    if (!val) return ""
    if (typeof val === "number") return excelDateToISO(val)
    const s = String(val).trim()
    if (/^\d{4}-\d{2}-\d{2}/.test(s)) {
      const [y, m, d] = s.substring(0,10).split("-").map(Number)
      return m > 12 ? `${y}-${String(d).padStart(2,"0")}-${String(m).padStart(2,"0")}` : s.substring(0,10)
    }
    const parts = s.split(/[\/\-\.]/)
    if (parts.length === 3) {
      const [a,b,c] = parts
      if (c.length === 4) return `${c}-${b.padStart(2,"0")}-${a.padStart(2,"0")}`
      if (a.length === 4) return `${a}-${b.padStart(2,"0")}-${c.padStart(2,"0")}`
      if (a.length === 2 && parseInt(a) >= 20) return `20${a}-${b.padStart(2,"0")}-${c.padStart(2,"0")}`
    }
    return ""
  }

  async function processOneFile(file: File, useManualMapping: boolean): Promise<string> {
    const isExcel = file.name.endsWith(".xlsx") || file.name.endsWith(".xls")

    if (isExcel) {
      const XLSX = await import("xlsx")
      const buffer = await file.arrayBuffer()
      const wb = XLSX.read(buffer, { type: "array", cellDates: false })
      const sheet = wb.Sheets[wb.SheetNames[0]]
      const rawRows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, raw: true }) as unknown[][]
      const headerRow = rawRows[0] || []
      const headers = headerRow.map(h => String(h ?? "").toLowerCase().trim())

      // Show headers for manual mapping
      if (!useManualMapping) {
        setDetectedHeaders(headerRow.map(h => String(h ?? "")))
      }

      function findCol(...names: string[]): number {
        for (const n of names) { const i = headers.findIndex(h => h.includes(n)); if (i >= 0) return i }
        return -1
      }

      const dc = useManualMapping ? colMapping.date : (findCol("data","date","dt") >= 0 ? findCol("data","date","dt") : 0)
      const dsc = useManualMapping ? colMapping.desc : (findCol("descri","descrição","historico","movimento") >= 0 ? findCol("descri","descrição","historico","movimento") : 1)
      const vc = useManualMapping ? colMapping.value : findCol("valor","montante","amount","value")
      const debC = findCol("débito","debito","debit","saída")
      const credC = findCol("crédito","credito","credit","entrada")
      const rc = useManualMapping ? colMapping.ref : (findCol("referência","referencia","ref","doc","nº doc"))
      const saldoC = findCol("saldo","balance")

      const csvLines = ["data;descricao;valor;referencia"]
      for (const row of rawRows.slice(1)) {
        if (!row || !Array.isArray(row) || row.length < 2) continue
        const dateVal = safeDateStr(row[dc])
        if (!dateVal) continue
        const desc = String(row[dsc] ?? "").replace(/;/g, ",").substring(0, 500)
        let amount: number
        if (vc >= 0) { amount = Number(row[vc]) || 0 }
        else if (debC >= 0 && credC >= 0) {
          const deb = Math.abs(Number(row[debC]) || 0)
          const cred = Math.abs(Number(row[credC]) || 0)
          amount = cred > 0 ? cred : -deb
        } else {
          amount = 0
          for (let c = 0; c < row.length; c++) {
            if (c === dc || c === dsc || c === (rc >= 0 ? rc : -1) || c === (saldoC >= 0 ? saldoC : -1)) continue
            const v = Number(row[c])
            if (v !== 0 && !isNaN(v)) { amount = v; break }
          }
        }
        if (amount === 0) continue
        const ref = rc >= 0 ? String(row[rc] ?? "").replace(/;/g, ",") : ""
        csvLines.push(`${dateVal};${desc};${amount};${ref}`)
      }
      const csv = csvLines.join("\n")
      const result = await importBankStatement(id, csv, "csv")
      return result.error ? `Erro (${file.name}): ${result.error}` : `${file.name}: ${result.count} transacções importadas`
    } else {
      const text = await file.text()
      const result = await importBankStatement(id, text, "csv")
      return result.error ? `Erro (${file.name}): ${result.error}` : `${file.name}: ${result.count} transacções importadas`
    }
  }

  async function handleImportFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files
    if (!files || files.length === 0) return
    setImporting(true)
    setImportResult(null)

    try {
      const results: string[] = []
      for (let i = 0; i < files.length; i++) {
        setImportProgress(`A processar ${i+1}/${files.length}: ${files[i].name}...`)
        const r = await processOneFile(files[i], showColMapping)
        results.push(r)
      }
      setImportResult(results.join("\n"))
      setImportProgress("")
      await loadData()
    } catch (err) {
      setImportResult(`Erro: ${err instanceof Error ? err.message : "formato inválido"}`)
    }
    setImporting(false)
  }

  async function handleClearAll() {
    if (!confirm(`Eliminar TODOS os ${transactions.length} movimentos desta conta? Esta acção não pode ser desfeita.`)) return
    setImporting(true)
    const result = await clearAllTransactions(id)
    setImportResult(`${result.removed} movimentos eliminados. Conta limpa.`)
    setImporting(false)
    await loadData()
  }

  if (loading || !account) {
    return (
      <div className="space-y-6">
        <PageHeader title="Conta Bancária" description="A carregar..." />
        <div className="grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse"><CardContent className="p-6"><div className="h-16 bg-muted rounded" /></CardContent></Card>
          ))}
        </div>
      </div>
    )
  }

  const totalCredits = transactions.filter((t) => t.type === "credit").reduce((s, t) => s + t.amount, 0)
  const totalDebits = transactions.filter((t) => t.type === "debit").reduce((s, t) => s + t.amount, 0)

  return (
    <div className="space-y-6">
      <PageHeader title={account.bank_name} description={`IBAN: ${account.iban || "N/A"} | Conta ${account.account_type}`}>
        <Button variant="outline" size="sm" onClick={() => setShowImport(!showImport)}>
          <Upload className="h-3 w-3" /> Importar Extracto
        </Button>
        <Button size="sm" asChild>
          <a href={`/facturacao/contas-bancarias/${id}/reconciliacao`}>Reconciliação</a>
        </Button>
        <Button variant="destructive" size="sm" onClick={async () => {
          if (!confirm(`Tem a certeza que deseja eliminar a conta "${account.bank_name}"? Todos os movimentos serão apagados.`)) return
          const res = await deleteBankAccount(id)
          if (!res.error) router.push("/facturacao/contas-bancarias")
          else alert("Erro: " + res.error)
        }}>
          <Trash2 className="h-3 w-3" /> Eliminar Conta
        </Button>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard title="Saldo Actual" value={formatKz(account.current_balance)} icon={Landmark} />
        <StatCard title="Entradas" value={formatKz(totalCredits)} icon={ArrowUpCircle} description="Total de créditos" />
        <StatCard title="Saídas" value={formatKz(totalDebits)} icon={ArrowDownCircle} description="Total de débitos" />
      </div>

      {/* Import Section */}
      {showImport && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Importar Extracto Bancário</h3>
              <Button variant="destructive" size="sm" onClick={handleClearAll} disabled={importing || transactions.length === 0}>
                <Trash2 className="h-3 w-3" /> Limpar Todos ({transactions.length})
              </Button>
            </div>

            <p className="text-sm text-muted-foreground">
              Aceita <strong>Excel (.xlsx)</strong> ou <strong>CSV</strong>. Seleccione <strong>vários ficheiros</strong> para importar de uma vez.<br />
              Valores positivos = créditos (+verde), negativos = débitos (-vermelho).
            </p>

            {/* Multiple file input */}
            <div className="flex items-center gap-4">
              <input type="file" accept=".csv,.txt,.xlsx,.xls" multiple onChange={handleImportFiles} disabled={importing}
                className="text-sm file:mr-3 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-primary file:text-primary-foreground file:cursor-pointer" />
              {importing && <div className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin text-primary" /><span className="text-xs text-muted-foreground">{importProgress}</span></div>}
            </div>

            {/* Manual column mapping toggle */}
            <div className="border-t pt-3">
              <button onClick={() => setShowColMapping(!showColMapping)} className="text-sm text-primary hover:underline cursor-pointer">
                {showColMapping ? "▼ Ocultar mapeamento manual" : "▶ Mapear colunas manualmente"}
              </button>
            </div>

            {showColMapping && (
              <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border space-y-3">
                <p className="text-xs text-muted-foreground">Indique o número da coluna (começando em 0) para cada campo:</p>
                {detectedHeaders.length > 0 && (
                  <div className="text-xs bg-muted p-2 rounded">
                    <strong>Colunas detectadas:</strong> {detectedHeaders.map((h, i) => <span key={i} className="inline-block mr-2"><strong>{i}</strong>={h}</span>)}
                  </div>
                )}
                <div className="grid grid-cols-4 gap-3">
                  <div>
                    <label className="text-xs font-medium mb-1 block">Data (coluna)</label>
                    <input type="number" min="0" value={colMapping.date} onChange={e => setColMapping({...colMapping, date: parseInt(e.target.value)||0})} className="h-9 w-full rounded-md border px-3 text-sm" />
                  </div>
                  <div>
                    <label className="text-xs font-medium mb-1 block">Descrição (coluna)</label>
                    <input type="number" min="0" value={colMapping.desc} onChange={e => setColMapping({...colMapping, desc: parseInt(e.target.value)||0})} className="h-9 w-full rounded-md border px-3 text-sm" />
                  </div>
                  <div>
                    <label className="text-xs font-medium mb-1 block">Valor (coluna)</label>
                    <input type="number" min="0" value={colMapping.value} onChange={e => setColMapping({...colMapping, value: parseInt(e.target.value)||0})} className="h-9 w-full rounded-md border px-3 text-sm" />
                  </div>
                  <div>
                    <label className="text-xs font-medium mb-1 block">Referência (coluna)</label>
                    <input type="number" min="-1" value={colMapping.ref} onChange={e => setColMapping({...colMapping, ref: parseInt(e.target.value)||-1})} className="h-9 w-full rounded-md border px-3 text-sm" />
                  </div>
                </div>
                <p className="text-[10px] text-muted-foreground">Use -1 na referência se não existir. Ao activar o mapeamento manual, os nomes das colunas são ignorados.</p>
              </div>
            )}

            {importResult && (
              <div className={`p-3 rounded-md text-sm whitespace-pre-line ${importResult.includes("Erro") ? "bg-destructive/10 text-destructive" : "bg-success/10 text-success"}`}>
                {!importResult.includes("Erro") && <CheckCircle2 className="h-4 w-4 inline mr-1" />}
                {importResult}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Transactions - 30 per page */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Movimentos ({transactions.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {transactions.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">Sem movimentos. Importe um extracto ou registe pagamentos.</p>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left bg-muted/30">
                      <th className="p-3 font-medium text-muted-foreground">Data</th>
                      <th className="p-3 font-medium text-muted-foreground">Descrição</th>
                      <th className="p-3 font-medium text-muted-foreground">Referência</th>
                      <th className="p-3 font-medium text-muted-foreground text-center">Reconciliado</th>
                      <th className="p-3 font-medium text-muted-foreground text-right">Valor</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.slice((page - 1) * perPage, page * perPage).map((t) => (
                      <tr key={t.id} className="border-b last:border-0 hover:bg-muted/50">
                        <td className="p-3 text-muted-foreground">{formatDate(t.date)}</td>
                        <td className="p-3">{t.description || "-"}</td>
                        <td className="p-3 text-muted-foreground text-xs">{t.reference || "-"}</td>
                        <td className="p-3 text-center">
                          {t.reconciled ? (
                            <Badge variant="success" className="text-xs">Sim</Badge>
                          ) : (
                            <Badge variant="outline" className="text-xs">Não</Badge>
                          )}
                        </td>
                        <td className={`p-3 text-right font-semibold ${t.type === "credit" ? "text-green-600" : "text-red-600"}`}>
                          {t.type === "credit" ? "+" : "-"}{formatKz(t.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {/* Pagination */}
              <div className="flex items-center justify-between pt-4 border-t mt-2">
                <p className="text-xs text-muted-foreground">
                  {(page - 1) * perPage + 1}-{Math.min(page * perPage, transactions.length)} de {transactions.length} movimentos
                </p>
                <div className="flex items-center gap-1">
                  <Button variant="outline" size="sm" className="h-7" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                    <ChevronLeft className="h-3 w-3" />
                  </Button>
                  <span className="text-xs px-2">{page} / {Math.ceil(transactions.length / perPage)}</span>
                  <Button variant="outline" size="sm" className="h-7" disabled={page >= Math.ceil(transactions.length / perPage)} onClick={() => setPage(page + 1)}>
                    <ChevronRight className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
