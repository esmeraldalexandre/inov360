"use client"

import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Globe, Eye, Edit, Palette, BarChart3, Smartphone, Monitor, Plus } from "lucide-react"
import { useState } from "react"

export default function SitePage() {
  const [tab, setTab] = useState("paginas")

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-1 border-b pb-2">
        <h1 className="text-lg font-semibold mr-4">Criador de Sites</h1>
        <button onClick={() => setTab("paginas")} className={"px-3 py-1.5 rounded-md text-sm cursor-pointer " + (tab === "paginas" ? "bg-muted font-medium" : "hover:bg-muted/50 text-muted-foreground")}>Páginas</button>
        <button onClick={() => setTab("tema")} className={"px-3 py-1.5 rounded-md text-sm cursor-pointer " + (tab === "tema" ? "bg-muted font-medium" : "hover:bg-muted/50 text-muted-foreground")}>Tema</button>
        <button onClick={() => setTab("seo")} className={"px-3 py-1.5 rounded-md text-sm cursor-pointer " + (tab === "seo" ? "bg-muted font-medium" : "hover:bg-muted/50 text-muted-foreground")}>SEO</button>
        <button onClick={() => setTab("analytics")} className={"px-3 py-1.5 rounded-md text-sm cursor-pointer " + (tab === "analytics" ? "bg-muted font-medium" : "hover:bg-muted/50 text-muted-foreground")}>Estatísticas</button>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard title="Visitantes (Mês)" value="12.450" icon={Eye} description="+18% vs mês anterior" />
        <StatCard title="Páginas Vistas" value="48.320" icon={Monitor} />
        <StatCard title="Mobile" value="62%" icon={Smartphone} description="Desktop: 38%" />
        <StatCard title="Taxa de Conversão" value="3.4%" icon={BarChart3} />
      </div>

      {tab === "paginas" && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Páginas do Site</CardTitle>
            <Button size="sm"><Plus className="h-3 w-3" /> Nova Página</Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {[
                { url: "/", title: "Homepage", views: 8420, status: "Publicada" },
                { url: "/sobre", title: "Sobre Nós", views: 2150, status: "Publicada" },
                { url: "/servicos", title: "Serviços", views: 3280, status: "Publicada" },
                { url: "/funcionalidades", title: "Funcionalidades", views: 1890, status: "Publicada" },
                { url: "/precos", title: "Preços", views: 1456, status: "Publicada" },
                { url: "/contacto", title: "Contacto", views: 980, status: "Publicada" },
                { url: "/blog", title: "Blog", views: 0, status: "Rascunho" },
              ].map((p) => (
                <div key={p.url} className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50">
                    <Globe className="h-5 w-5 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{p.title}</p>
                    <p className="text-xs text-muted-foreground font-mono">www.inov360.ao{p.url}</p>
                  </div>
                  <div className="text-right text-xs text-muted-foreground">
                    <p>{p.views.toLocaleString()} visitas</p>
                  </div>
                  <Badge variant={p.status === "Publicada" ? "success" : "secondary"}>{p.status}</Badge>
                  <Button variant="ghost" size="sm" className="h-7"><Edit className="h-3 w-3" /></Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {tab === "tema" && (
        <Card>
          <CardHeader><CardTitle className="text-base">Personalização do Tema</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Cor Primária</label>
                <div className="flex gap-2"><Input type="color" defaultValue="#1e40af" className="w-16 h-10 p-1" /><Input defaultValue="#1e40af" /></div>
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Cor Secundária</label>
                <div className="flex gap-2"><Input type="color" defaultValue="#0f766e" className="w-16 h-10 p-1" /><Input defaultValue="#0f766e" /></div>
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Fonte Principal</label>
                <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                  <option>Inter</option><option>Roboto</option><option>Montserrat</option><option>Poppins</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Logotipo</label>
                <Input type="file" accept="image/*" />
              </div>
            </div>
            <Button><Palette className="h-4 w-4" /> Guardar Tema</Button>
          </CardContent>
        </Card>
      )}

      {tab === "seo" && (
        <Card>
          <CardHeader><CardTitle className="text-base">Configurações SEO</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Título do Site</label>
              <Input defaultValue="INOV 360 - Gestão Inteligente" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Descrição Meta</label>
              <textarea className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm" defaultValue="Plataforma ERP moderna para gestão empresarial em Angola." />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Palavras-Chave</label>
              <Input defaultValue="ERP, Angola, gestão, facturação, contabilidade" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Google Analytics ID</label>
              <Input placeholder="G-XXXXXXXXXX" />
            </div>
            <Button>Guardar SEO</Button>
          </CardContent>
        </Card>
      )}

      {tab === "analytics" && (
        <Card>
          <CardHeader><CardTitle className="text-base">Estatísticas de Tráfego</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-end gap-3 h-48 pt-4">
              {[65, 78, 82, 70, 88, 95, 72, 85, 90, 78, 92, 88].map((h, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full bg-gradient-to-t from-blue-600 to-blue-400 rounded-t" style={{ height: `${h}%` }} />
                  <span className="text-xs text-muted-foreground">D{i + 1}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
