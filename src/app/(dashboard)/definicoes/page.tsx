import type { Metadata } from "next"
import Link from "next/link"
import { PageHeader } from "@/components/shared/page-header"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Building2, Users, UserCog, FileText, Shield } from "lucide-react"

export const metadata: Metadata = { title: "Definições" }

export default function DefinicoesPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Definições" description="Configure a sua conta e empresa" />

      {/* Quick Links */}
      <div className="grid gap-3 sm:grid-cols-3 mb-6">
        <Link href="/definicoes/utilizadores" className="flex items-center gap-3 p-4 rounded-lg border hover:bg-muted/50 transition-colors">
          <Shield className="h-5 w-5 text-primary" />
          <div>
            <p className="text-sm font-semibold">Utilizadores e Permissões</p>
            <p className="text-xs text-muted-foreground">Gerir acessos e funções</p>
          </div>
        </Link>
        <Link href="/definicoes/facturacao" className="flex items-center gap-3 p-4 rounded-lg border hover:bg-muted/50 transition-colors">
          <FileText className="h-5 w-5 text-primary" />
          <div>
            <p className="text-sm font-semibold">Configuração de Facturas</p>
            <p className="text-xs text-muted-foreground">Séries, AGT, textos</p>
          </div>
        </Link>
        <Link href="/contabilidade/plano-contas" className="flex items-center gap-3 p-4 rounded-lg border hover:bg-muted/50 transition-colors">
          <Building2 className="h-5 w-5 text-primary" />
          <div>
            <p className="text-sm font-semibold">Plano de Contas</p>
            <p className="text-xs text-muted-foreground">PGCA angolano</p>
          </div>
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-primary" />
              <CardTitle className="text-base">Dados da Empresa</CardTitle>
            </div>
            <CardDescription>Informações da sua organização</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Nome da Empresa</label>
              <Input defaultValue="INOV Holding" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">NIF</label>
                <Input defaultValue="5412345678" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Telefone</label>
                <Input defaultValue="+244 923 000 000" />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Email</label>
              <Input defaultValue="info@inovholding.co.ao" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Morada</label>
              <Input defaultValue="Rua da Missão, Luanda, Angola" />
            </div>
            <Button>Guardar Alterações</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <UserCog className="h-5 w-5 text-primary" />
              <CardTitle className="text-base">Facturação</CardTitle>
            </div>
            <CardDescription>Configurações de facturação</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Prefixo Factura</label>
                <Input defaultValue="FT" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Próximo Número</label>
                <Input type="number" defaultValue="46" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Taxa IVA (%)</label>
                <Input type="number" defaultValue="14" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Moeda</label>
                <Input defaultValue="AOA" disabled />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Prazo de Pagamento (dias)</label>
              <Input type="number" defaultValue="30" />
            </div>
            <Button>Guardar Alterações</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
