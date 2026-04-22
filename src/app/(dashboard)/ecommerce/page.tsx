"use client"

import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { ShoppingBag, Package, TrendingUp, Users, Plus, Search } from "lucide-react"
import { useState } from "react"

const produtos = [
  { id: "1", nome: "Laptop Dell Latitude", preco: 850000, stock: 12, vendas: 45, imagem: "💻" },
  { id: "2", nome: "Impressora HP LaserJet", preco: 320000, stock: 8, vendas: 22, imagem: "🖨️" },
  { id: "3", nome: "Monitor 24'' Samsung", preco: 180000, stock: 25, vendas: 67, imagem: "🖥️" },
  { id: "4", nome: "Teclado Logitech", preco: 45000, stock: 50, vendas: 120, imagem: "⌨️" },
  { id: "5", nome: "Rato sem fios", preco: 28000, stock: 78, vendas: 98, imagem: "🖱️" },
  { id: "6", nome: "Cabo HDMI 2m", preco: 12000, stock: 150, vendas: 210, imagem: "🔌" },
]

const encomendas = [
  { id: "ENC-001", cliente: "João Silva", total: 1250000, status: "Entregue", data: "08/04/2026" },
  { id: "ENC-002", cliente: "Maria Santos", total: 680000, status: "Em Envio", data: "09/04/2026" },
  { id: "ENC-003", cliente: "Unitel SA", total: 3200000, status: "Pago", data: "09/04/2026" },
  { id: "ENC-004", cliente: "Total Energies", total: 890000, status: "Pendente", data: "10/04/2026" },
]

function fmt(v: number) { return new Intl.NumberFormat("pt-AO").format(v) + " Kz" }

export default function EcommercePage() {
  const [tab, setTab] = useState("produtos")

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-1 border-b pb-2">
        <h1 className="text-lg font-semibold mr-4">e-Commerce</h1>
        <button onClick={() => setTab("produtos")} className={"px-3 py-1.5 rounded-md text-sm cursor-pointer " + (tab === "produtos" ? "bg-muted font-medium" : "hover:bg-muted/50 text-muted-foreground")}>Produtos</button>
        <button onClick={() => setTab("encomendas")} className={"px-3 py-1.5 rounded-md text-sm cursor-pointer " + (tab === "encomendas" ? "bg-muted font-medium" : "hover:bg-muted/50 text-muted-foreground")}>Encomendas</button>
        <button onClick={() => setTab("categorias")} className={"px-3 py-1.5 rounded-md text-sm cursor-pointer " + (tab === "categorias" ? "bg-muted font-medium" : "hover:bg-muted/50 text-muted-foreground")}>Categorias</button>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard title="Vendas Online (Mês)" value="6.025.000 Kz" icon={TrendingUp} description="+24% vs mês anterior" />
        <StatCard title="Produtos Activos" value={String(produtos.length)} icon={Package} />
        <StatCard title="Encomendas" value={String(encomendas.length)} icon={ShoppingBag} />
        <StatCard title="Clientes Online" value="156" icon={Users} />
      </div>

      {tab === "produtos" && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Catálogo Online</CardTitle>
            <Button size="sm"><Plus className="h-3 w-3" /> Adicionar Produto</Button>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {produtos.map(p => (
                <Card key={p.id} className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-4">
                    <div className="aspect-square bg-gradient-to-br from-slate-50 to-slate-100 rounded-lg flex items-center justify-center text-6xl mb-3">{p.imagem}</div>
                    <p className="font-semibold text-sm">{p.nome}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-base font-bold text-primary">{fmt(p.preco)}</span>
                      <Badge variant={p.stock > 0 ? "success" : "destructive"}>{p.stock > 0 ? `${p.stock} stock` : "Esgotado"}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{p.vendas} vendas</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {tab === "encomendas" && (
        <Card>
          <CardHeader><CardTitle className="text-base">Encomendas Online</CardTitle></CardHeader>
          <CardContent>
            <table className="w-full text-sm">
              <thead><tr className="border-b bg-muted/30 text-left">
                <th className="p-3 font-medium text-muted-foreground">ID</th>
                <th className="p-3 font-medium text-muted-foreground">Cliente</th>
                <th className="p-3 font-medium text-muted-foreground">Data</th>
                <th className="p-3 font-medium text-muted-foreground text-right">Total</th>
                <th className="p-3 font-medium text-muted-foreground text-center">Estado</th>
              </tr></thead>
              <tbody>
                {encomendas.map(e => (
                  <tr key={e.id} className="border-b last:border-0 hover:bg-muted/50">
                    <td className="p-3 font-mono text-xs font-semibold text-primary">{e.id}</td>
                    <td className="p-3">{e.cliente}</td>
                    <td className="p-3 text-muted-foreground">{e.data}</td>
                    <td className="p-3 text-right font-medium">{fmt(e.total)}</td>
                    <td className="p-3 text-center">
                      <Badge variant={e.status === "Entregue" ? "success" : e.status === "Pendente" ? "warning" : "default"}>{e.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {tab === "categorias" && (
        <Card>
          <CardHeader><CardTitle className="text-base">Categorias de Produtos</CardTitle></CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-3">
              {["Informática", "Escritório", "Electrónica", "Acessórios", "Serviços", "Manutenção"].map(c => (
                <div key={c} className="p-4 rounded-lg border hover:bg-muted/50 cursor-pointer">
                  <p className="font-medium">{c}</p>
                  <p className="text-xs text-muted-foreground">{Math.floor(Math.random() * 20 + 5)} produtos</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
