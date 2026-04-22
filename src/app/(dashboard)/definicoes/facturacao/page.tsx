"use client"

import { PageHeader } from "@/components/shared/page-header"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { FileText, Shield, Hash, QrCode, Settings, AlertTriangle, Image as ImageIcon, Upload, X } from "lucide-react"
import { useState, useRef } from "react"

export default function ConfigFacturacaoPage() {
  const [logoPreview, setLogoPreview] = useState<string | null>(null)
  const [headerHTML, setHeaderHTML] = useState("INOV HOLDING CORPORATE-PRESTAÇÃO DE SERVIÇOS, LDA")
  const [tagline, setTagline] = useState("HOLDING CORPORATE — Gestão Inteligente, Crescimento Real.")
  const fileInputRef = useRef<HTMLInputElement>(null)

  function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (evt) => {
      if (evt.target?.result) setLogoPreview(evt.target.result as string)
    }
    reader.readAsDataURL(file)
  }

  function removeLogo() {
    setLogoPreview(null)
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Configuração de Facturação" description="Parametrize a emissão de facturas conforme os requisitos da AGT" />

      {/* AGT Compliance Info */}
      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="p-6">
          <div className="flex items-start gap-3">
            <Shield className="h-6 w-6 text-primary shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold">Facturação Electrónica — AGT Angola</h3>
              <p className="text-sm text-muted-foreground mt-1">
                O INOV 360 está preparado para emissão de facturas electrónicas conforme os requisitos obrigatórios
                impostos pela Administração Geral Tributária (AGT). Todas as facturas incluem:
              </p>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 mt-4">
                <div className="flex items-center gap-2 text-sm">
                  <Hash className="h-4 w-4 text-primary" />
                  <span>ATCUD obrigatório</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <QrCode className="h-4 w-4 text-primary" />
                  <span>QR Code na factura</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Shield className="h-4 w-4 text-primary" />
                  <span>Hash de integridade</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <FileText className="h-4 w-4 text-primary" />
                  <span>Nº certificação AGT</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Cabeçalho da Factura — Logo + Textos */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <ImageIcon className="h-5 w-5 text-primary" /> Cabeçalho da Factura
          </CardTitle>
          <CardDescription>Logotipo e textos que aparecem no topo de todas as facturas</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Logo Upload */}
            <div>
              <label className="text-sm font-medium mb-2 block">Logotipo da Empresa</label>
              <div className="flex items-start gap-4">
                <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-lg border-2 border-dashed border-slate-200 bg-slate-50 overflow-hidden">
                  {logoPreview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={logoPreview} alt="Logo" className="h-full w-full object-contain" />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-900 text-lg font-bold text-white">I</div>
                  )}
                </div>
                <div className="flex-1 space-y-2">
                  <input ref={fileInputRef} type="file" accept="image/png,image/jpeg,image/svg+xml" onChange={handleLogoUpload} className="hidden" id="logo-upload" />
                  <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
                    <Upload className="h-3 w-3" /> Carregar Logo
                  </Button>
                  {logoPreview && (
                    <Button variant="ghost" size="sm" onClick={removeLogo} className="text-destructive">
                      <X className="h-3 w-3" /> Remover
                    </Button>
                  )}
                  <p className="text-xs text-muted-foreground">PNG, JPG ou SVG. Máx. 2MB. Recomendado: 300×300px.</p>
                </div>
              </div>
            </div>

            {/* Textos do Cabeçalho */}
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Nome Comercial (grande)</label>
                <Input defaultValue="INOV" placeholder="Nome abreviado visível no topo" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Razão Social Completa</label>
                <Input value={headerHTML} onChange={(e) => setHeaderHTML(e.target.value)} placeholder="Nome completo da empresa" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Slogan / Tagline</label>
                <Input value={tagline} onChange={(e) => setTagline(e.target.value)} placeholder="Frase de apresentação" />
              </div>
            </div>
          </div>

          {/* Preview */}
          <div className="mt-6 pt-6 border-t">
            <p className="text-xs font-medium text-muted-foreground mb-2">Pré-visualização do Cabeçalho:</p>
            <div className="rounded-lg border bg-white p-6">
              <div className="flex items-center gap-3 mb-3">
                {logoPreview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={logoPreview} alt="Logo" className="h-12 w-12 object-contain" />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-900 text-lg font-bold text-white">I</div>
                )}
                <div>
                  <p className="text-xl font-bold text-blue-900 leading-none">INOV</p>
                  <p className="text-[9px] text-muted-foreground mt-0.5">{tagline}</p>
                </div>
              </div>
              <p className="font-bold text-sm">{headerHTML}</p>
              <p className="text-xs text-muted-foreground">Contribuinte N.º: 5412345678</p>
              <p className="text-xs text-muted-foreground">Rua da Missão, Luanda, Angola</p>
            </div>
          </div>

          <div className="mt-4 flex gap-3">
            <Button>Guardar Cabeçalho</Button>
            <Button variant="outline">Pré-visualizar Factura</Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Dados da Empresa na Factura */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" /> Dados do Emitente
            </CardTitle>
            <CardDescription>Dados que aparecem no cabeçalho da factura</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Nome/Razão Social da Empresa</label>
              <Input defaultValue="INOV Holding, Lda." />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-sm font-medium mb-1.5 block">NIF do Emitente *</label>
                <Input defaultValue="5412345678" placeholder="NIF da empresa" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Nº Contribuinte AGT</label>
                <Input placeholder="Número AGT" />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Morada Fiscal</label>
              <Input defaultValue="Rua da Missão, Luanda, Angola" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Telefone</label>
                <Input defaultValue="+244 923 000 000" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Email</label>
                <Input defaultValue="info@inov360.ao" />
              </div>
            </div>
            <Button>Guardar Dados</Button>
          </CardContent>
        </Card>

        {/* Certificação AGT */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" /> Certificação AGT
            </CardTitle>
            <CardDescription>Dados de certificação do software de facturação</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Nº Certificação do Software</label>
              <Input defaultValue="INOV360-2026" placeholder="Número atribuído pela AGT" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Chave de Certificação</label>
              <Input type="password" placeholder="Chave privada para hash" />
            </div>
            <div className="rounded-md bg-warning/10 border border-warning/20 p-3 text-sm">
              <div className="flex items-center gap-2 font-medium text-warning">
                <AlertTriangle className="h-4 w-4" /> Requisitos Obrigatórios AGT
              </div>
              <ul className="mt-2 space-y-1 text-muted-foreground text-xs">
                <li>• NIF do emitente e do adquirente em todas as facturas</li>
                <li>• Numeração sequencial e cronológica por série</li>
                <li>• ATCUD (código único de documento) obrigatório</li>
                <li>• QR Code com dados fiscais codificados</li>
                <li>• Hash SHA-256 de integridade do documento</li>
                <li>• Data e hora de emissão</li>
                <li>• Descrição dos bens/serviços com quantidade e preço</li>
                <li>• Taxa e valor de IVA discriminados</li>
                <li>• Menção "IVA - Regime de Caixa" se aplicável</li>
                <li>• Indicação "Documento processado por programa certificado pela AGT"</li>
              </ul>
            </div>
            <Button>Guardar Certificação</Button>
          </CardContent>
        </Card>

        {/* Séries e Numeração */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Hash className="h-5 w-5 text-primary" /> Séries e Numeração
            </CardTitle>
            <CardDescription>Configure as séries de documentos</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              {[
                { type: "Factura", prefix: "FT", series: "A", next: 46 },
                { type: "Factura-Recibo", prefix: "FR", series: "A", next: 1 },
                { type: "Nota de Crédito", prefix: "NC", series: "A", next: 1 },
                { type: "Nota de Débito", prefix: "ND", series: "A", next: 1 },
                { type: "Factura Proforma", prefix: "PF", series: "A", next: 1 },
                { type: "Orçamento", prefix: "ORC", series: "A", next: 1 },
                { type: "Guia de Remessa", prefix: "GR", series: "A", next: 1 },
                { type: "Factura Compra", prefix: "FC", series: "A", next: 1 },
              ].map((doc) => (
                <div key={doc.type} className="flex items-center gap-3 p-3 rounded-lg border">
                  <div className="flex-1">
                    <p className="text-sm font-medium">{doc.type}</p>
                    <p className="text-xs text-muted-foreground">
                      Formato: {doc.prefix} {doc.series} 2026/{String(doc.next).padStart(5, "0")}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs font-mono">{doc.prefix}</Badge>
                    <Badge variant="secondary" className="text-xs">Série {doc.series}</Badge>
                    <span className="text-xs text-muted-foreground">Próx: {doc.next}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Texto e Condições */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Settings className="h-5 w-5 text-primary" /> Textos da Factura
            </CardTitle>
            <CardDescription>Textos padrão incluídos nas facturas</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Rodapé da Factura</label>
              <textarea
                className="flex min-h-[60px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                defaultValue="Documento processado por programa certificado pela AGT. INOV 360 - Software Nº XXXX/AGT/2026."
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Condições de Pagamento</label>
              <textarea
                className="flex min-h-[60px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                defaultValue="Pagamento a 30 dias. Após o prazo serão aplicados juros de mora à taxa legal em vigor."
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Dados Bancários (impressos na factura)</label>
              <textarea
                className="flex min-h-[60px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                defaultValue="BAI - Banco Angolano de Investimentos&#10;IBAN: AO06 0000 0000 0000 0000 0000 0&#10;Titular: INOV Holding, Lda."
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Taxa IVA Padrão (%)</label>
              <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                <option value="14">14% (Taxa Normal)</option>
                <option value="7">7% (Taxa Reduzida)</option>
                <option value="5">5% (Taxa Intermédia)</option>
                <option value="0">0% (Isento)</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Prazo de Pagamento Padrão (dias)</label>
              <Input type="number" defaultValue="30" min="0" />
            </div>
            <Button>Guardar Configurações</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
