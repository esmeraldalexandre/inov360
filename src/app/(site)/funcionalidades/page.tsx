import type { Metadata } from "next"
import { Card, CardContent } from "@/components/ui/card"
import {
  FileText, Receipt, ShoppingCart, Users, Package,
  Target, UserPlus, Handshake, Phone, CalendarCheck,
  UserCog, Building2, CalendarDays, Wallet,
  BookOpen, FileSpreadsheet, BarChart3, Calculator,
} from "lucide-react"

export const metadata: Metadata = { title: "Funcionalidades" }

const sections = [
  {
    title: "Facturação e Vendas",
    description: "Gestão completa do ciclo de vendas com conformidade fiscal angolana.",
    features: [
      { icon: FileText, name: "Facturas", desc: "Crie e envie facturas profissionais com cálculo automático de IVA." },
      { icon: Receipt, name: "Orçamentos", desc: "Prepare orçamentos e converta-os em facturas com um clique." },
      { icon: ShoppingCart, name: "Encomendas", desc: "Gerencie encomendas de venda e acompanhe entregas." },
      { icon: Users, name: "Clientes", desc: "Base de dados completa de clientes com histórico de transações." },
      { icon: Package, name: "Produtos", desc: "Catálogo de produtos e serviços com controlo de preços e stock." },
    ],
  },
  {
    title: "CRM - Gestão Comercial",
    description: "Acompanhe cada oportunidade de negócio do primeiro contacto ao fecho.",
    features: [
      { icon: Target, name: "Pipeline", desc: "Visualize o seu funil de vendas num quadro Kanban intuitivo." },
      { icon: UserPlus, name: "Leads", desc: "Capture e qualifique potenciais clientes de várias fontes." },
      { icon: Handshake, name: "Oportunidades", desc: "Acompanhe negócios com probabilidade e valor esperado." },
      { icon: Phone, name: "Contactos", desc: "Base de dados centralizada de todos os seus contactos." },
      { icon: CalendarCheck, name: "Actividades", desc: "Agende chamadas, reuniões e tarefas de seguimento." },
    ],
  },
  {
    title: "Recursos Humanos",
    description: "Gestão de pessoas com cálculos salariais conformes à legislação angolana.",
    features: [
      { icon: UserCog, name: "Funcionários", desc: "Fichas completas com dados pessoais, contratuais e bancários." },
      { icon: Building2, name: "Departamentos", desc: "Estrutura organizacional hierárquica da empresa." },
      { icon: CalendarDays, name: "Férias", desc: "Pedidos de férias com fluxo de aprovação e calendário." },
      { icon: Wallet, name: "Folha Pagamento", desc: "Processamento salarial com IRT e INSS calculados automaticamente." },
    ],
  },
  {
    title: "Contabilidade",
    description: "Contabilidade integrada com o Plano Geral de Contabilidade Angolano (PGCA).",
    features: [
      { icon: BookOpen, name: "Plano de Contas", desc: "PGCA pré-configurado com visualização hierárquica." },
      { icon: FileSpreadsheet, name: "Lançamentos", desc: "Lançamentos manuais e automáticos a partir de facturas e salários." },
      { icon: BarChart3, name: "Relatórios", desc: "Balancete, Balanço e Demonstração de Resultados." },
      { icon: Calculator, name: "Impostos", desc: "Resumo de IVA e preparação de declarações fiscais." },
    ],
  },
]

export default function FuncionalidadesPage() {
  return (
    <div className="container mx-auto px-4 py-16">
      <div className="text-center mb-16">
        <h1 className="text-4xl font-bold">Funcionalidades</h1>
        <p className="mt-3 text-lg text-muted-foreground max-w-2xl mx-auto">
          Conheça em detalhe cada módulo do INOV 360 e como pode ajudar a sua empresa.
        </p>
      </div>

      <div className="space-y-20">
        {sections.map((section) => (
          <div key={section.title}>
            <div className="mb-8">
              <h2 className="text-2xl font-bold">{section.title}</h2>
              <p className="mt-2 text-muted-foreground">{section.description}</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {section.features.map((feat) => (
                <Card key={feat.name}>
                  <CardContent className="p-5">
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                        <feat.icon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{feat.name}</h3>
                        <p className="mt-1 text-sm text-muted-foreground">{feat.desc}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
