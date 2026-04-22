"use client"

import { useEffect, useState } from "react"
import { PageHeader } from "@/components/shared/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { StatCard } from "@/components/shared/stat-card"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"
import { formatKz } from "@/lib/utils/format-currency"
import { exportToPDF, exportToExcel } from "@/lib/utils/export"
import { TrendingUp, TrendingDown, Landmark, PieChart, Download, BarChart3, Wallet } from "lucide-react"

interface FinData {
  totalVendas: number
  totalCompras: number
  totalPagamentosRecebidos: number
  totalPagamentosFeitos: number
  saldoBancario: number
  numFacturasVenda: number
  numFacturasCompra: number
  vendasPorMes: { mes: string; valor: number }[]
  comprasPorMes: { mes: string; valor: number }[]
  topClientes: { nome: string; total: number }[]
  topFornecedores: { nome: string; total: number }[]
}

export default function RelatoriosPage() {
  const [data, setData] = useState<FinData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const supabase = createClient()

      // Vendas (facturas emitidas, não canceladas)
      const { data: vendas } = await supabase
        .from("invoices")
        .select("total, amount_paid, issue_date, customer:customers(name)")
        .neq("status", "cancelled")
        .neq("status", "draft")

      // Compras
      const { data: compras } = await supabase
        .from("purchase_invoices")
        .select("total, amount_paid, issue_date, supplier:suppliers(name)")
        .neq("status", "cancelled")

      // Saldo bancário
      const { data: banks } = await supabase
        .from("bank_accounts")
        .select("current_balance")
        .eq("is_active", true)

      const totalVendas = (vendas || []).reduce((s, v) => s + (v.total || 0), 0)
      const totalCompras = (compras || []).reduce((s, c) => s + (c.total || 0), 0)
      const totalPagReceb = (vendas || []).reduce((s, v) => s + (v.amount_paid || 0), 0)
      const totalPagFeitos = (compras || []).reduce((s, c) => s + (c.amount_paid || 0), 0)
      const saldoBancario = (banks || []).reduce((s, b) => s + (b.current_balance || 0), 0)

      // Vendas por mês
      const vendasMes: Record<string, number> = {}
      const comprasMes: Record<string, number> = {}
      for (const v of vendas || []) {
        const m = (v.issue_date || "").substring(0, 7)
        vendasMes[m] = (vendasMes[m] || 0) + (v.total || 0)
      }
      for (const c of compras || []) {
        const m = (c.issue_date || "").substring(0, 7)
        comprasMes[m] = (comprasMes[m] || 0) + (c.total || 0)
      }

      // Top clientes
      const clienteTotals: Record<string, number> = {}
      for (const v of vendas || []) {
        const cust = v.customer as unknown as { name: string } | { name: string }[] | null
        const nome = Array.isArray(cust) ? (cust[0]?.name || "Outros") : (cust?.name || "Outros")
        clienteTotals[nome] = (clienteTotals[nome] || 0) + (v.total || 0)
      }
      const topClientes = Object.entries(clienteTotals)
        .map(([nome, total]) => ({ nome, total }))
        .sort((a, b) => b.total - a.total)
        .slice(0, 5)

      // Top fornecedores
      const fornTotals: Record<string, number> = {}
      for (const c of compras || []) {
        const sup = c.supplier as unknown as { name: string } | { name: string }[] | null
        const nome = Array.isArray(sup) ? (sup[0]?.name || "Outros") : (sup?.name || "Outros")
        fornTotals[nome] = (fornTotals[nome] || 0) + (c.total || 0)
      }
      const topFornecedores = Object.entries(fornTotals)
        .map(([nome, total]) => ({ nome, total }))
        .sort((a, b) => b.total - a.total)
        .slice(0, 5)

      const meses = [...new Set([...Object.keys(vendasMes), ...Object.keys(comprasMes)])].sort()

      setData({
        totalVendas,
        totalCompras,
        totalPagamentosRecebidos: totalPagReceb,
        totalPagamentosFeitos: totalPagFeitos,
        saldoBancario,
        numFacturasVenda: (vendas || []).length,
        numFacturasCompra: (compras || []).length,
        vendasPorMes: meses.map(m => ({ mes: m, valor: vendasMes[m] || 0 })),
        comprasPorMes: meses.map(m => ({ mes: m, valor: comprasMes[m] || 0 })),
        topClientes,
        topFornecedores,
      })
      setLoading(false)
    }
    load()
  }, [])

  if (loading || !data) {
    return <div className="space-y-6"><PageHeader title="Relatórios Financeiros" description="A carregar dados..." /><div className="h-64 animate-pulse bg-muted rounded-lg" /></div>
  }

  const resultado = data.totalVendas - data.totalCompras
  const margem = data.totalVendas > 0 ? ((resultado / data.totalVendas) * 100).toFixed(1) : "0"
  const maxBarVal = Math.max(...data.vendasPorMes.map(v => v.valor), ...data.comprasPorMes.map(c => c.valor), 1)

  function exportRelatorio() {
    exportToPDF({
      title: "Relatório Financeiro",
      subtitle: `Gerado em ${new Date().toLocaleDateString("pt-AO")}`,
      headers: ["Indicador", "Valor"],
      rows: [
        ["Total Vendas", formatKz(data!.totalVendas)],
        ["Total Compras", formatKz(data!.totalCompras)],
        ["Resultado (Vendas - Compras)", formatKz(resultado)],
        ["Margem", `${margem}%`],
        ["Pagamentos Recebidos", formatKz(data!.totalPagamentosRecebidos)],
        ["Pagamentos Efectuados", formatKz(data!.totalPagamentosFeitos)],
        ["Saldo Bancário Total", formatKz(data!.saldoBancario)],
        ["Nº Facturas Venda", String(data!.numFacturasVenda)],
        ["Nº Facturas Compra", String(data!.numFacturasCompra)],
      ],
      filename: `Relatorio_Financeiro_${new Date().toISOString().slice(0, 10)}`,
    })
  }

  function exportExcel() {
    const rows: (string | number)[][] = [
      ["RESUMO GERAL", ""],
      ["Total Vendas", data!.totalVendas],
      ["Total Compras", data!.totalCompras],
      ["Resultado", resultado],
      ["Saldo Bancário", data!.saldoBancario],
      ["", ""],
      ["VENDAS POR MÊS", ""],
      ...data!.vendasPorMes.map(v => [v.mes, v.valor]),
      ["", ""],
      ["COMPRAS POR MÊS", ""],
      ...data!.comprasPorMes.map(c => [c.mes, c.valor]),
      ["", ""],
      ["TOP CLIENTES", ""],
      ...data!.topClientes.map(c => [c.nome, c.total]),
      ["", ""],
      ["TOP FORNECEDORES", ""],
      ...data!.topFornecedores.map(f => [f.nome, f.total]),
    ]
    exportToExcel({
      title: "Relatório Financeiro",
      headers: ["Descrição", "Valor (Kz)"],
      rows,
      filename: `Relatorio_Financeiro_${new Date().toISOString().slice(0, 10)}`,
    })
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Relatórios Financeiros" description="Dados reais de vendas, compras e contas bancárias">
        <Button variant="outline" size="sm" onClick={exportRelatorio}><Download className="h-3 w-3" /> PDF</Button>
        <Button variant="outline" size="sm" onClick={exportExcel}><Download className="h-3 w-3" /> Excel</Button>
      </PageHeader>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
        <StatCard title="Total Vendas" value={formatKz(data.totalVendas)} icon={TrendingUp} description={`${data.numFacturasVenda} facturas`} />
        <StatCard title="Total Compras" value={formatKz(data.totalCompras)} icon={TrendingDown} description={`${data.numFacturasCompra} facturas`} />
        <StatCard title="Resultado" value={formatKz(resultado)} icon={Landmark} description={`Margem: ${margem}%`} />
        <StatCard title="Recebido" value={formatKz(data.totalPagamentosRecebidos)} icon={TrendingUp} description="Pagamentos clientes" />
        <StatCard title="Pago" value={formatKz(data.totalPagamentosFeitos)} icon={TrendingDown} description="Pagamentos fornecedores" />
        <StatCard title="Saldo Bancário" value={formatKz(data.saldoBancario)} icon={Wallet} description="Todas as contas" />
      </div>

      {/* Chart */}
      <Card>
        <CardHeader><CardTitle className="text-base">Evolução Mensal — Vendas vs Compras</CardTitle></CardHeader>
        <CardContent>
          {data.vendasPorMes.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">Sem dados para apresentar. Emita facturas de venda ou registe compras.</p>
          ) : (
            <div className="flex items-end gap-6 h-64 pt-4">
              {data.vendasPorMes.map((v, i) => {
                const vH = (v.valor / maxBarVal) * 100
                const cH = ((data.comprasPorMes[i]?.valor || 0) / maxBarVal) * 100
                const mesLabel = v.mes.length >= 7 ? v.mes.substring(5, 7) + "/" + v.mes.substring(2, 4) : v.mes
                return (
                  <div key={v.mes} className="flex-1 flex flex-col items-center gap-2">
                    <div className="flex gap-1 items-end w-full justify-center" style={{ height: "200px" }}>
                      <div className="w-8 bg-gradient-to-t from-green-600 to-green-400 rounded-t-md" style={{ height: `${Math.max(vH, 2)}%` }} title={`Vendas: ${formatKz(v.valor)}`} />
                      <div className="w-8 bg-gradient-to-t from-red-600 to-red-400 rounded-t-md" style={{ height: `${Math.max(cH, 2)}%` }} title={`Compras: ${formatKz(data.comprasPorMes[i]?.valor || 0)}`} />
                    </div>
                    <span className="text-xs font-medium text-muted-foreground">{mesLabel}</span>
                  </div>
                )
              })}
            </div>
          )}
          <div className="flex items-center justify-center gap-6 mt-4 text-xs">
            <div className="flex items-center gap-1.5"><div className="h-3 w-3 rounded-sm bg-green-500" /> Vendas (Crédito +)</div>
            <div className="flex items-center gap-1.5"><div className="h-3 w-3 rounded-sm bg-red-500" /> Compras (Débito -)</div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Custos vs Proveitos */}
        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><PieChart className="h-4 w-4" /> Proveitos (Crédito)</CardTitle></CardHeader>
          <CardContent>
            {data.topClientes.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">Sem dados de vendas.</p>
            ) : (
              <div className="space-y-3">
                {data.topClientes.map((c, i) => {
                  const pct = data.totalVendas > 0 ? (c.total / data.totalVendas * 100) : 0
                  return (
                    <div key={c.nome}>
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="font-medium">{i + 1}. {c.nome}</span>
                        <span className="text-green-600 font-semibold">+{formatKz(c.total)}</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-muted">
                        <div className="h-full rounded-full bg-green-500" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  )
                })}
                <div className="pt-3 border-t flex justify-between font-semibold text-sm">
                  <span>Total Vendas</span>
                  <span className="text-green-600">+{formatKz(data.totalVendas)}</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><BarChart3 className="h-4 w-4" /> Custos (Débito)</CardTitle></CardHeader>
          <CardContent>
            {data.topFornecedores.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">Sem dados de compras.</p>
            ) : (
              <div className="space-y-3">
                {data.topFornecedores.map((f, i) => {
                  const pct = data.totalCompras > 0 ? (f.total / data.totalCompras * 100) : 0
                  return (
                    <div key={f.nome}>
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="font-medium">{i + 1}. {f.nome}</span>
                        <span className="text-red-600 font-semibold">-{formatKz(f.total)}</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-muted">
                        <div className="h-full rounded-full bg-red-500" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  )
                })}
                <div className="pt-3 border-t flex justify-between font-semibold text-sm">
                  <span>Total Compras</span>
                  <span className="text-red-600">-{formatKz(data.totalCompras)}</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Resumo */}
      <Card>
        <CardHeader><CardTitle className="text-base">Demonstração de Resultados Simplificada</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b bg-muted/30 text-left">
                <th className="p-3 font-medium text-muted-foreground">Rubrica</th>
                <th className="p-3 font-medium text-muted-foreground text-right">Valor</th>
              </tr></thead>
              <tbody>
                <tr className="border-b"><td className="p-3 font-medium">Vendas e Prestações de Serviços</td><td className="p-3 text-right text-green-600 font-semibold">+{formatKz(data.totalVendas)}</td></tr>
                <tr className="border-b"><td className="p-3 font-medium">Custo das Mercadorias e Serviços</td><td className="p-3 text-right text-red-600 font-semibold">-{formatKz(data.totalCompras)}</td></tr>
                <tr className="border-b bg-muted/20"><td className="p-3 font-bold">Resultado Bruto</td><td className={`p-3 text-right font-bold text-lg ${resultado >= 0 ? "text-green-600" : "text-red-600"}`}>{resultado >= 0 ? "+" : ""}{formatKz(resultado)}</td></tr>
                <tr className="border-b"><td className="p-3">Margem Bruta</td><td className="p-3 text-right font-medium">{margem}%</td></tr>
                <tr className="border-b"><td className="p-3">Pagamentos Recebidos (Clientes)</td><td className="p-3 text-right text-green-600">+{formatKz(data.totalPagamentosRecebidos)}</td></tr>
                <tr className="border-b"><td className="p-3">Pagamentos Efectuados (Fornecedores)</td><td className="p-3 text-right text-red-600">-{formatKz(data.totalPagamentosFeitos)}</td></tr>
                <tr className="bg-muted/30"><td className="p-3 font-bold">Saldo Bancário Total</td><td className="p-3 text-right font-bold text-lg">{formatKz(data.saldoBancario)}</td></tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
