import type { Metadata } from "next"
import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plus } from "lucide-react"

export const metadata: Metadata = { title: "Produtos" }

const products = [
  { code: "SRV-001", name: "Consultoria de Gestão", type: "Serviço", unit: "hr", price: "25.000 Kz", tax: "14%", stock: "-" },
  { code: "SRV-002", name: "Auditoria Financeira", type: "Serviço", unit: "un", price: "500.000 Kz", tax: "14%", stock: "-" },
  { code: "PRD-001", name: "Licença Software Anual", type: "Produto", unit: "un", price: "120.000 Kz", tax: "14%", stock: "50" },
  { code: "PRD-002", name: "Equipamento de Rede", type: "Produto", unit: "un", price: "85.000 Kz", tax: "14%", stock: "25" },
  { code: "SRV-003", name: "Formação Empresarial", type: "Serviço", unit: "hr", price: "15.000 Kz", tax: "Isento", stock: "-" },
  { code: "PRD-003", name: "Material de Escritório", type: "Produto", unit: "un", price: "5.000 Kz", tax: "14%", stock: "200" },
]

export default function ProdutosPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Produtos e Serviços" description="Catálogo de produtos e serviços">
        <Button><Plus className="h-4 w-4" /> Novo Produto</Button>
      </PageHeader>

      <Card>
        <CardContent className="p-4">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left">
                  <th className="pb-3 font-medium text-muted-foreground">Código</th>
                  <th className="pb-3 font-medium text-muted-foreground">Nome</th>
                  <th className="pb-3 font-medium text-muted-foreground text-center">Tipo</th>
                  <th className="pb-3 font-medium text-muted-foreground text-center">Unidade</th>
                  <th className="pb-3 font-medium text-muted-foreground text-right">Preço</th>
                  <th className="pb-3 font-medium text-muted-foreground text-center">IVA</th>
                  <th className="pb-3 font-medium text-muted-foreground text-center">Stock</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.code} className="border-b last:border-0 hover:bg-muted/50 cursor-pointer">
                    <td className="py-3 font-mono text-xs">{p.code}</td>
                    <td className="py-3 font-medium">{p.name}</td>
                    <td className="py-3 text-center">
                      <Badge variant={p.type === "Serviço" ? "secondary" : "default"}>{p.type}</Badge>
                    </td>
                    <td className="py-3 text-center text-muted-foreground">{p.unit}</td>
                    <td className="py-3 text-right font-medium">{p.price}</td>
                    <td className="py-3 text-center text-muted-foreground">{p.tax}</td>
                    <td className="py-3 text-center text-muted-foreground">{p.stock}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
