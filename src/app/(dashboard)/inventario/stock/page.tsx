"use client"

import { useEffect, useState } from "react"
import { PageHeader } from "@/components/shared/page-header"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { EmptyState } from "@/components/shared/empty-state"
import { getProducts } from "@/lib/actions/products"
import { formatKz } from "@/lib/utils/format-currency"
import { Warehouse, Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { exportToPDF, exportToExcel } from "@/lib/utils/export"
import type { Product } from "@/types"

export default function StockPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getProducts().then((r) => {
      if (r.data) setProducts(r.data.filter((p: Product) => p.type === "product"))
      setLoading(false)
    })
  }, [])

  return (
    <div className="space-y-6">
      <PageHeader title="Stock" description="Posição actual de stock dos artigos">
        <Button variant="outline" size="sm" onClick={() => exportToPDF({ title: "Posição de Stock", headers: ["Código","Artigo","Quantidade","Mínimo","Valor Unit.","Valor Total","Estado"], rows: products.map(p=>{ const low=p.stock_quantity<=p.min_stock_quantity&&p.min_stock_quantity>0; return [p.code||"-",p.name,String(p.stock_quantity),String(p.min_stock_quantity),formatKz(p.cost_price||p.unit_price),formatKz(p.stock_quantity*(p.cost_price||p.unit_price)),low?"Stock Baixo":p.stock_quantity===0?"Esgotado":"Normal"]}), filename: `Stock_${new Date().toISOString().slice(0,10)}`, orientation: "landscape" })}><Download className="h-3 w-3" /> PDF</Button>
        <Button variant="outline" size="sm" onClick={() => exportToExcel({ title: "Posição de Stock", headers: ["Código","Artigo","Quantidade","Mínimo","Valor Unitário","Valor Total"], rows: products.map(p=>[p.code||"",p.name,p.stock_quantity,p.min_stock_quantity,p.cost_price||p.unit_price,p.stock_quantity*(p.cost_price||p.unit_price)]), filename: `Stock_${new Date().toISOString().slice(0,10)}` })}><Download className="h-3 w-3" /> Excel</Button>
      </PageHeader>

      {!loading && products.length === 0 ? (
        <EmptyState icon={Warehouse} title="Sem artigos em stock" description="Crie artigos do tipo 'Bem' para controlar stock." />
      ) : (
        <Card>
          <CardContent className="p-4">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left">
                    <th className="pb-3 font-medium text-muted-foreground">Código</th>
                    <th className="pb-3 font-medium text-muted-foreground">Artigo</th>
                    <th className="pb-3 font-medium text-muted-foreground text-center">Quantidade</th>
                    <th className="pb-3 font-medium text-muted-foreground text-center">Mínimo</th>
                    <th className="pb-3 font-medium text-muted-foreground text-right">Valor Unit.</th>
                    <th className="pb-3 font-medium text-muted-foreground text-right">Valor Total</th>
                    <th className="pb-3 font-medium text-muted-foreground text-center">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => {
                    const low = p.stock_quantity <= p.min_stock_quantity && p.min_stock_quantity > 0
                    return (
                      <tr key={p.id} className="border-b last:border-0 hover:bg-muted/50">
                        <td className="py-3 font-mono text-xs">{p.code || "-"}</td>
                        <td className="py-3 font-medium">{p.name}</td>
                        <td className="py-3 text-center font-medium">{p.stock_quantity}</td>
                        <td className="py-3 text-center text-muted-foreground">{p.min_stock_quantity}</td>
                        <td className="py-3 text-right">{formatKz(p.cost_price || p.unit_price)}</td>
                        <td className="py-3 text-right font-medium">{formatKz(p.stock_quantity * (p.cost_price || p.unit_price))}</td>
                        <td className="py-3 text-center">
                          {low ? <Badge variant="destructive">Stock Baixo</Badge> :
                           p.stock_quantity === 0 ? <Badge variant="outline">Esgotado</Badge> :
                           <Badge variant="success">Normal</Badge>}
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
    </div>
  )
}
