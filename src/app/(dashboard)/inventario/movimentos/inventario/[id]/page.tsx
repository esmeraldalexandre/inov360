"use client"

import { useEffect, useState, useCallback } from "react"
import { useParams, useRouter } from "next/navigation"
import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { getStockCountItems, updatePhysicalCount, finalizeStockCount } from "@/lib/actions/inventory"
import { createClient } from "@/lib/supabase/client"
import { exportToPDF, exportToExcel } from "@/lib/utils/export"
import { ClipboardList, CheckCircle2, AlertTriangle, Loader2, Save, Download, TrendingUp, TrendingDown } from "lucide-react"

interface CountItem {
  id: string
  product_id: string
  system_quantity: number
  physical_quantity: number
  difference: number
  notes: string | null
  product: { name: string; code: string | null; unit: string } | null
}

interface StockCountHeader { id: string; number: string; count_date: string; status: string; notes: string | null }

export default function InventarioDetalhePage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string
  const [header, setHeader] = useState<StockCountHeader | null>(null)
  const [items, setItems] = useState<CountItem[]>([])
  const [loading, setLoading] = useState(true)
  const [finalizing, setFinalizing] = useState(false)
  const [savingItem, setSavingItem] = useState<string | null>(null)
  const [filter, setFilter] = useState("")

  const loadData = useCallback(async () => {
    const supabase = createClient()
    const [headerRes, itemsRes] = await Promise.all([
      supabase.from("stock_counts").select("*").eq("id", id).single(),
      getStockCountItems(id),
    ])
    if (headerRes.data) setHeader(headerRes.data)
    if (itemsRes.data) setItems(itemsRes.data as unknown as CountItem[])
    setLoading(false)
  }, [id])

  useEffect(() => { loadData() }, [loadData])

  async function handleUpdate(itemId: string, value: string) {
    const qty = parseFloat(value) || 0
    setSavingItem(itemId)
    await updatePhysicalCount(itemId, qty)
    setItems(items.map(it => it.id === itemId ? { ...it, physical_quantity: qty, difference: qty - it.system_quantity } : it))
    setSavingItem(null)
  }

  async function handleFinalize() {
    if (!confirm("Finalizar inventário? O stock dos artigos será ajustado para os valores físicos contados. Esta acção não pode ser desfeita.")) return
    setFinalizing(true)
    const result = await finalizeStockCount(id)
    if (result.error) { alert("Erro: " + result.error); setFinalizing(false); return }
    alert("Inventário finalizado com sucesso! Stock ajustado.")
    router.push("/inventario/movimentos")
  }

  const filtered = items.filter(item =>
    !filter ||
    (item.product?.name || "").toLowerCase().includes(filter.toLowerCase()) ||
    (item.product?.code || "").toLowerCase().includes(filter.toLowerCase())
  )

  const totalDiff = items.reduce((s, i) => s + (i.difference || 0), 0)
  const itemsCounted = items.filter(i => i.physical_quantity > 0).length
  const itemsWithDiff = items.filter(i => i.difference !== 0).length
  const isDraft = header?.status === "draft"

  if (loading || !header) {
    return <div className="space-y-4"><PageHeader title="Inventário" description="A carregar..." /></div>
  }

  return (
    <div className="space-y-4">
      <PageHeader title={`Inventário ${header.number}`} description={`Data: ${new Date(header.count_date).toLocaleDateString("pt-AO")} | Estado: ${header.status === "draft" ? "Em Curso" : "Concluído"}`}>
        <Button variant="outline" size="sm" onClick={() => exportToPDF({
          title: `Inventário Físico ${header.number}`,
          subtitle: `Data: ${new Date(header.count_date).toLocaleDateString("pt-AO")}`,
          headers: ["Código", "Artigo", "Sistema", "Físico", "Diferença"],
          rows: items.map(i => [i.product?.code || "-", i.product?.name || "-", String(i.system_quantity), String(i.physical_quantity), String(i.difference)]),
          filename: `Inventario_${header.number.replace(/\s/g, "_")}`,
          orientation: "landscape",
        })}><Download className="h-3 w-3" /> PDF</Button>
        <Button variant="outline" size="sm" onClick={() => exportToExcel({
          title: `Inventário Físico ${header.number}`,
          headers: ["Código", "Artigo", "Unidade", "Stock Sistema", "Stock Físico", "Diferença"],
          rows: items.map(i => [i.product?.code || "", i.product?.name || "", i.product?.unit || "", i.system_quantity, i.physical_quantity, i.difference]),
          filename: `Inventario_${header.number.replace(/\s/g, "_")}`,
        })}><Download className="h-3 w-3" /> Excel</Button>
        {isDraft && (
          <Button size="sm" onClick={handleFinalize} disabled={finalizing}>
            {finalizing ? <Loader2 className="h-3 w-3 animate-spin" /> : <CheckCircle2 className="h-3 w-3" />}
            {finalizing ? "A finalizar..." : "Finalizar Inventário"}
          </Button>
        )}
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard title="Artigos" value={String(items.length)} icon={ClipboardList} description={`${itemsCounted} contados`} />
        <StatCard title="Com Diferença" value={String(itemsWithDiff)} icon={AlertTriangle} description="Requer atenção" />
        <StatCard title="Diferença Total" value={totalDiff > 0 ? `+${totalDiff}` : String(totalDiff)} icon={totalDiff >= 0 ? TrendingUp : TrendingDown} description="unidades" />
        <StatCard title="Estado" value={isDraft ? "Em Curso" : "Concluído"} icon={CheckCircle2} />
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Contagem Física — Disponível Físico vs Sistema</CardTitle>
          <Input placeholder="Filtrar artigos..." value={filter} onChange={(e) => setFilter(e.target.value)} className="w-64 h-9" />
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/30 text-left">
                  <th className="p-3 font-medium text-muted-foreground">Código</th>
                  <th className="p-3 font-medium text-muted-foreground">Artigo</th>
                  <th className="p-3 font-medium text-muted-foreground text-right">Disponível Sistema</th>
                  <th className="p-3 font-medium text-muted-foreground text-right">Disponível Físico</th>
                  <th className="p-3 font-medium text-muted-foreground text-right">Diferença</th>
                  <th className="p-3 font-medium text-muted-foreground text-center">Estado</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(item => {
                  const diff = item.difference
                  const diffColor = diff === 0 ? "text-muted-foreground" : diff > 0 ? "text-green-600" : "text-red-600"
                  return (
                    <tr key={item.id} className="border-b last:border-0 hover:bg-muted/30">
                      <td className="p-3 font-mono text-xs text-muted-foreground">{item.product?.code || "-"}</td>
                      <td className="p-3 font-medium">{item.product?.name || "-"}</td>
                      <td className="p-3 text-right font-mono">{item.system_quantity} {item.product?.unit || "un"}</td>
                      <td className="p-3 text-right">
                        {isDraft ? (
                          <div className="flex items-center justify-end gap-2">
                            <Input
                              type="number"
                              step="0.01"
                              min="0"
                              defaultValue={item.physical_quantity}
                              onBlur={(e) => handleUpdate(item.id, e.target.value)}
                              className="h-8 w-28 text-right"
                            />
                            {savingItem === item.id && <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />}
                            {savingItem !== item.id && <Save className="h-3 w-3 text-muted-foreground/30" />}
                          </div>
                        ) : (
                          <span className="font-mono">{item.physical_quantity} {item.product?.unit || "un"}</span>
                        )}
                      </td>
                      <td className={"p-3 text-right font-semibold " + diffColor}>
                        {diff > 0 ? "+" : ""}{diff}
                      </td>
                      <td className="p-3 text-center">
                        {diff === 0 ? (
                          <Badge variant="success" className="text-xs"><CheckCircle2 className="h-3 w-3 mr-1" /> OK</Badge>
                        ) : (
                          <Badge variant={diff > 0 ? "default" : "destructive"} className="text-xs">
                            <AlertTriangle className="h-3 w-3 mr-1" /> {diff > 0 ? "Sobra" : "Falta"}
                          </Badge>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          {isDraft && (
            <div className="p-4 border-t bg-muted/20 text-xs text-muted-foreground">
              <strong>Como usar:</strong> Insira a quantidade física contada em cada artigo. A diferença é calculada automaticamente. Quando terminar, clique em "Finalizar Inventário" para ajustar o stock do sistema aos valores físicos.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
