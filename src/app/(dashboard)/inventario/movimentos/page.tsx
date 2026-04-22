"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { EmptyState } from "@/components/shared/empty-state"
import { getMovements, createMovement, getStockCounts, createStockCount } from "@/lib/actions/inventory"
import { getProducts } from "@/lib/actions/products"
import { formatKz } from "@/lib/utils/format-currency"
import { formatDate } from "@/lib/utils/format-date"
import { ArrowUpCircle, ArrowDownCircle, RotateCw, FileSpreadsheet, Plus, Loader2, Eye, ClipboardList } from "lucide-react"
import type { Product } from "@/types"

interface Movement {
  id: string; type: string; quantity: number; unit_cost: number; date: string
  description: string | null; reference_type: string | null
  product: { name: string; code: string | null; stock_quantity: number; unit: string } | null
}

interface StockCount { id: string; number: string; count_date: string; status: string }

const TYPE_LABELS: Record<string, { label: string; color: string; icon: typeof ArrowUpCircle }> = {
  entry: { label: "Entrada", color: "text-green-600", icon: ArrowUpCircle },
  exit: { label: "Saída", color: "text-red-600", icon: ArrowDownCircle },
  adjustment: { label: "Ajuste", color: "text-blue-600", icon: RotateCw },
  return: { label: "Devolução", color: "text-orange-600", icon: ArrowUpCircle },
}

export default function MovimentosPage() {
  const [tab, setTab] = useState("movimentos")
  const [movements, setMovements] = useState<Movement[]>([])
  const [counts, setCounts] = useState<StockCount[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [showEntryForm, setShowEntryForm] = useState(false)
  const [showExitForm, setShowExitForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [creatingCount, setCreatingCount] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [movType, setMovType] = useState<"entry" | "exit">("entry")
  const [productId, setProductId] = useState("")
  const [quantity, setQuantity] = useState("")
  const [unitCost, setUnitCost] = useState("")
  const [description, setDescription] = useState("")

  useEffect(() => { loadData() }, [])

  async function loadData() {
    const [m, c, p] = await Promise.all([getMovements(), getStockCounts(), getProducts()])
    if (m.data) setMovements(m.data as unknown as Movement[])
    if (c.data) setCounts(c.data as StockCount[])
    if (p.data) setProducts(p.data.filter((pr: Product) => pr.type === "product"))
    setLoading(false)
  }

  async function handleCreateMovement() {
    if (!productId || !quantity) { setError("Preencha os campos obrigatórios"); return }
    setSaving(true); setError(null)
    const result = await createMovement({
      product_id: productId,
      type: movType,
      quantity: parseFloat(quantity),
      unit_cost: parseFloat(unitCost) || 0,
      description,
    })
    if (result.error) { setError(result.error); setSaving(false) }
    else {
      setShowEntryForm(false); setShowExitForm(false); setSaving(false)
      setProductId(""); setQuantity(""); setUnitCost(""); setDescription("")
      await loadData()
    }
  }

  function openEntry() { setMovType("entry"); setShowEntryForm(true); setShowExitForm(false); setError(null) }
  function openExit() { setMovType("exit"); setShowExitForm(true); setShowEntryForm(false); setError(null) }

  async function handleStartStockCount() {
    setCreatingCount(true)
    const result = await createStockCount()
    setCreatingCount(false)
    if (result.error) { alert(result.error); return }
    if (result.id) window.location.href = `/inventario/movimentos/inventario/${result.id}`
  }

  const entradas = movements.filter(m => m.type === "entry").reduce((s, m) => s + m.quantity, 0)
  const saidas = movements.filter(m => m.type === "exit").reduce((s, m) => s + m.quantity, 0)

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-1 border-b pb-2">
        <h1 className="text-lg font-semibold mr-4">Movimentos de Stock</h1>
        <button onClick={() => setTab("movimentos")} className={"px-3 py-1.5 rounded-md text-sm cursor-pointer " + (tab === "movimentos" ? "bg-muted font-medium" : "hover:bg-muted/50 text-muted-foreground")}>Movimentos</button>
        <button onClick={() => setTab("inventarios")} className={"px-3 py-1.5 rounded-md text-sm cursor-pointer " + (tab === "inventarios" ? "bg-muted font-medium" : "hover:bg-muted/50 text-muted-foreground")}>Inventários</button>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard title="Total Movimentos" value={String(movements.length)} icon={FileSpreadsheet} />
        <StatCard title="Entradas" value={String(entradas)} icon={ArrowUpCircle} description="unidades" />
        <StatCard title="Saídas" value={String(saidas)} icon={ArrowDownCircle} description="unidades" />
        <StatCard title="Inventários" value={String(counts.length)} icon={ClipboardList} />
      </div>

      {tab === "movimentos" && (
        <>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={openEntry}>
              <ArrowUpCircle className="h-3 w-3" /> Nova Entrada
            </Button>
            <Button size="sm" className="bg-red-600 hover:bg-red-700" onClick={openExit}>
              <ArrowDownCircle className="h-3 w-3" /> Nova Saída
            </Button>
            <Button size="sm" variant="outline" onClick={handleStartStockCount} disabled={creatingCount}>
              {creatingCount ? <Loader2 className="h-3 w-3 animate-spin" /> : <ClipboardList className="h-3 w-3" />}
              {creatingCount ? "A criar..." : "Iniciar Inventário"}
            </Button>
          </div>

          {(showEntryForm || showExitForm) && (
            <Card className={"border-2 " + (movType === "entry" ? "border-green-200" : "border-red-200")}>
              <CardHeader><CardTitle className="text-base">{movType === "entry" ? "Nova Entrada de Stock" : "Nova Saída de Stock"}</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                {error && <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-sm font-medium mb-1 block">Artigo *</label>
                    <select value={productId} onChange={(e) => setProductId(e.target.value)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" required>
                      <option value="">Seleccionar artigo...</option>
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.code ? `${p.code} - ` : ""}{p.name} (Stock: {p.stock_quantity} {p.unit})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Quantidade *</label>
                    <Input type="number" step="0.01" min="0" value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="0" required />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Custo Unitário (Kz)</label>
                    <Input type="number" step="0.01" min="0" value={unitCost} onChange={(e) => setUnitCost(e.target.value)} placeholder="0,00" />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Descrição / Motivo</label>
                    <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder={movType === "entry" ? "Ex: Compra, Devolução" : "Ex: Venda, Quebra"} />
                  </div>
                </div>
                <div className="flex gap-3">
                  <Button onClick={handleCreateMovement} disabled={saving} className={movType === "entry" ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700"}>
                    {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                    {saving ? "A registar..." : `Registar ${movType === "entry" ? "Entrada" : "Saída"}`}
                  </Button>
                  <Button variant="outline" onClick={() => { setShowEntryForm(false); setShowExitForm(false) }}>Cancelar</Button>
                </div>
              </CardContent>
            </Card>
          )}

          {!loading && movements.length === 0 ? (
            <EmptyState icon={FileSpreadsheet} title="Sem movimentos" description="Registe entradas e saídas de stock para manter o inventário actualizado." />
          ) : movements.length > 0 && (
            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-muted/30 text-left">
                        <th className="p-3 font-medium text-muted-foreground">Data</th>
                        <th className="p-3 font-medium text-muted-foreground">Artigo</th>
                        <th className="p-3 font-medium text-muted-foreground text-center">Tipo</th>
                        <th className="p-3 font-medium text-muted-foreground text-right">Quantidade</th>
                        <th className="p-3 font-medium text-muted-foreground text-right">Custo Unit.</th>
                        <th className="p-3 font-medium text-muted-foreground">Descrição</th>
                        <th className="p-3 font-medium text-muted-foreground">Origem</th>
                      </tr>
                    </thead>
                    <tbody>
                      {movements.map((m) => {
                        const info = TYPE_LABELS[m.type] || TYPE_LABELS.entry
                        const Icon = info.icon
                        return (
                          <tr key={m.id} className="border-b last:border-0 hover:bg-muted/50">
                            <td className="p-3 text-muted-foreground">{formatDate(m.date)}</td>
                            <td className="p-3">
                              <p className="font-medium">{m.product?.name || "-"}</p>
                              {m.product?.code && <p className="text-xs text-muted-foreground font-mono">{m.product.code}</p>}
                            </td>
                            <td className="p-3 text-center">
                              <div className={"inline-flex items-center gap-1 text-xs font-medium " + info.color}>
                                <Icon className="h-3 w-3" /> {info.label}
                              </div>
                            </td>
                            <td className={"p-3 text-right font-semibold " + info.color}>
                              {m.type === "entry" ? "+" : m.type === "exit" ? "-" : "±"}{m.quantity} {m.product?.unit || "un"}
                            </td>
                            <td className="p-3 text-right text-muted-foreground">{m.unit_cost > 0 ? formatKz(m.unit_cost) : "-"}</td>
                            <td className="p-3 text-xs">{m.description || "-"}</td>
                            <td className="p-3">
                              <Badge variant="outline" className="text-[10px]">{m.reference_type || "manual"}</Badge>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {tab === "inventarios" && (
        <>
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">Inventários físicos comparando stock do sistema com contagem real</p>
            <Button size="sm" onClick={handleStartStockCount} disabled={creatingCount}>
              {creatingCount ? <Loader2 className="h-3 w-3 animate-spin" /> : <Plus className="h-3 w-3" />}
              Novo Inventário
            </Button>
          </div>

          {!loading && counts.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title="Sem inventários realizados"
              description="Inicie um inventário físico para comparar o stock do sistema com a contagem real dos artigos."
              actionLabel="Iniciar Inventário"
              onAction={handleStartStockCount}
            />
          ) : counts.length > 0 && (
            <Card>
              <CardContent className="p-0">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/30 text-left">
                      <th className="p-3 font-medium text-muted-foreground">Número</th>
                      <th className="p-3 font-medium text-muted-foreground">Data</th>
                      <th className="p-3 font-medium text-muted-foreground text-center">Estado</th>
                      <th className="p-3 font-medium text-muted-foreground text-center">Acções</th>
                    </tr>
                  </thead>
                  <tbody>
                    {counts.map(c => (
                      <tr key={c.id} className="border-b last:border-0 hover:bg-muted/50">
                        <td className="p-3 font-mono text-sm font-semibold text-primary">{c.number}</td>
                        <td className="p-3 text-muted-foreground">{formatDate(c.count_date)}</td>
                        <td className="p-3 text-center">
                          <Badge variant={c.status === "completed" ? "success" : c.status === "draft" ? "warning" : "secondary"}>
                            {c.status === "completed" ? "Concluído" : c.status === "draft" ? "Em Curso" : "Cancelado"}
                          </Badge>
                        </td>
                        <td className="p-3 text-center">
                          <Button variant="ghost" size="sm" asChild className="h-7">
                            <Link href={`/inventario/movimentos/inventario/${c.id}`}>
                              <Eye className="h-3 w-3" /> {c.status === "draft" ? "Continuar" : "Ver"}
                            </Link>
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  )
}
