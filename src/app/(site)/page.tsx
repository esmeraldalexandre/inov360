import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  FileText,
  Target,
  Users,
  Calculator,
  ArrowRight,
  Shield,
  Cloud,
  Zap,
  CheckCircle2,
  BarChart3,
} from "lucide-react"

const modules = [
  {
    icon: FileText,
    title: "Facturação e Vendas",
    description:
      "Crie facturas profissionais, orçamentos e gerencie pagamentos. Conforme as normas da AGT.",
  },
  {
    icon: Target,
    title: "CRM",
    description:
      "Pipeline visual de vendas, gestão de leads e oportunidades. Nunca perca um negócio.",
  },
  {
    icon: Users,
    title: "Recursos Humanos",
    description:
      "Gestão de funcionários, folha de pagamento com cálculo automático de IRT e INSS.",
  },
  {
    icon: Calculator,
    title: "Contabilidade",
    description:
      "Plano de Contas PGCA, lançamentos automáticos, balancete e demonstrações financeiras.",
  },
]

const advantages = [
  {
    icon: Zap,
    title: "Fácil de Usar",
    description: "Interface intuitiva que qualquer pessoa consegue utilizar sem formação.",
  },
  {
    icon: Cloud,
    title: "Seguro na Nuvem",
    description: "Os seus dados estão seguros e acessíveis de qualquer lugar, a qualquer hora.",
  },
  {
    icon: Shield,
    title: "Feito para Angola",
    description: "IVA 14%, IRT, INSS, moeda Kwanza e conformidade com a AGT integrados.",
  },
]

const pricingPlans = [
  {
    name: "Starter",
    price: "Grátis",
    period: "",
    description: "Para empreendedores a começar",
    features: ["1 Utilizador", "100 Facturas/mês", "Módulo Facturação", "Suporte por email"],
    cta: "Começar Grátis",
    highlighted: false,
  },
  {
    name: "Profissional",
    price: "29.900",
    period: "/mês",
    description: "Para empresas em crescimento",
    features: [
      "5 Utilizadores",
      "Facturas ilimitadas",
      "Todos os módulos",
      "Relatórios avançados",
      "Suporte prioritário",
    ],
    cta: "Começar Agora",
    highlighted: true,
  },
  {
    name: "Empresarial",
    price: "79.900",
    period: "/mês",
    description: "Para grandes empresas",
    features: [
      "Utilizadores ilimitados",
      "Facturas ilimitadas",
      "Todos os módulos",
      "API & Integrações",
      "Suporte dedicado 24/7",
      "Formação incluída",
    ],
    cta: "Contactar Vendas",
    highlighted: false,
  },
]

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-chart-2/5" />
        <div className="container mx-auto px-4 py-20 sm:py-32 relative">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border bg-muted/50 px-4 py-1.5 text-sm mb-6">
              <span className="flex h-2 w-2 rounded-full bg-success" />
              Plataforma ERP para Angola
            </div>
            <h1 className="text-4xl font-bold tracking-tight sm:text-6xl bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent">
              Gestão Inteligente para Empresas Angolanas
            </h1>
            <p className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto">
              Facturação, CRM, Recursos Humanos e Contabilidade integrados numa
              plataforma moderna e fácil de usar. Feito para o mercado angolano.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button size="lg" asChild>
                <Link href="/registar">
                  Começar Grátis <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/funcionalidades">Ver Funcionalidades</Link>
              </Button>
            </div>
          </div>

          {/* Dashboard Preview */}
          <div className="mt-16 mx-auto max-w-5xl">
            <div className="rounded-xl border bg-card shadow-2xl overflow-hidden">
              <div className="flex items-center gap-2 border-b px-4 py-3 bg-muted/50">
                <div className="flex gap-1.5">
                  <div className="h-3 w-3 rounded-full bg-red-400" />
                  <div className="h-3 w-3 rounded-full bg-yellow-400" />
                  <div className="h-3 w-3 rounded-full bg-green-400" />
                </div>
                <div className="flex-1 flex justify-center">
                  <div className="rounded-md bg-muted px-4 py-1 text-xs text-muted-foreground">
                    app.inov360.ao/painel
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-4 gap-4 p-6">
                <div className="rounded-lg border bg-background p-4">
                  <p className="text-xs text-muted-foreground">Receita Mensal</p>
                  <p className="text-2xl font-bold mt-1">12.5M Kz</p>
                  <p className="text-xs text-success mt-1">+12% vs mês anterior</p>
                </div>
                <div className="rounded-lg border bg-background p-4">
                  <p className="text-xs text-muted-foreground">Facturas Emitidas</p>
                  <p className="text-2xl font-bold mt-1">234</p>
                  <p className="text-xs text-success mt-1">+8% vs mês anterior</p>
                </div>
                <div className="rounded-lg border bg-background p-4">
                  <p className="text-xs text-muted-foreground">Clientes Activos</p>
                  <p className="text-2xl font-bold mt-1">156</p>
                  <p className="text-xs text-success mt-1">+5 novos</p>
                </div>
                <div className="rounded-lg border bg-background p-4">
                  <p className="text-xs text-muted-foreground">A Receber</p>
                  <p className="text-2xl font-bold mt-1">3.2M Kz</p>
                  <p className="text-xs text-warning mt-1">15 facturas pendentes</p>
                </div>
              </div>
              <div className="h-48 bg-gradient-to-t from-muted/50 to-transparent flex items-end justify-center pb-8">
                <div className="flex gap-1 items-end">
                  {[40, 65, 45, 80, 55, 90, 70, 85, 60, 95, 75, 88].map((h, i) => (
                    <div
                      key={i}
                      className="w-8 rounded-t bg-primary/70"
                      style={{ height: `${h}%` }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Modules */}
      <section className="container mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold">Tudo o que precisa, num só lugar</h2>
          <p className="mt-3 text-muted-foreground max-w-2xl mx-auto">
            Quatro módulos integrados que cobrem todas as áreas da sua empresa.
          </p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {modules.map((mod) => (
            <Card key={mod.title} className="group hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors mb-4">
                  <mod.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold">{mod.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{mod.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Why INOV 360 */}
      <section className="bg-muted/30 py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold">Porquê INOV 360?</h2>
          </div>
          <div className="grid gap-8 md:grid-cols-3 max-w-4xl mx-auto">
            {advantages.map((adv) => (
              <div key={adv.title} className="text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 mx-auto mb-4">
                  <adv.icon className="h-7 w-7 text-primary" />
                </div>
                <h3 className="text-lg font-semibold">{adv.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{adv.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="container mx-auto px-4 py-20">
        <div className="grid gap-8 sm:grid-cols-3 text-center">
          <div>
            <p className="text-4xl font-bold text-primary">500+</p>
            <p className="text-sm text-muted-foreground mt-1">Empresas Angolanas</p>
          </div>
          <div>
            <p className="text-4xl font-bold text-primary">50.000+</p>
            <p className="text-sm text-muted-foreground mt-1">Facturas Emitidas</p>
          </div>
          <div>
            <p className="text-4xl font-bold text-primary">99.9%</p>
            <p className="text-sm text-muted-foreground mt-1">Disponibilidade</p>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="bg-muted/30 py-20" id="precos">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold">Planos e Preços</h2>
            <p className="mt-3 text-muted-foreground">
              Escolha o plano ideal para o tamanho da sua empresa.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3 max-w-5xl mx-auto">
            {pricingPlans.map((plan) => (
              <Card
                key={plan.name}
                className={`relative ${plan.highlighted ? "border-primary shadow-lg scale-105" : ""}`}
              >
                {plan.highlighted && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground">
                      Mais Popular
                    </span>
                  </div>
                )}
                <CardContent className="p-6 pt-8">
                  <h3 className="text-lg font-semibold">{plan.name}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{plan.description}</p>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-3xl font-bold">
                      {plan.price === "Grátis" ? plan.price : `${plan.price} Kz`}
                    </span>
                    {plan.period && (
                      <span className="text-sm text-muted-foreground">{plan.period}</span>
                    )}
                  </div>
                  <ul className="mt-6 space-y-3">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-center gap-2 text-sm">
                        <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Button
                    className="w-full mt-6"
                    variant={plan.highlighted ? "default" : "outline"}
                    asChild
                  >
                    <Link href="/registar">{plan.cta}</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-4 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <BarChart3 className="h-12 w-12 text-primary mx-auto mb-4" />
          <h2 className="text-3xl font-bold">
            Pronto para transformar a gestão da sua empresa?
          </h2>
          <p className="mt-3 text-muted-foreground">
            Junte-se a centenas de empresas angolanas que já usam o INOV 360.
          </p>
          <Button size="lg" className="mt-6" asChild>
            <Link href="/registar">
              Começar Agora — É Grátis <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>
    </>
  )
}
