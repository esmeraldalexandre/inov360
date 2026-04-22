import type { Metadata } from "next"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { CheckCircle2, X } from "lucide-react"

export const metadata: Metadata = { title: "Preços" }

const plans = [
  {
    name: "Starter",
    price: "Grátis",
    period: "",
    description: "Ideal para empreendedores e freelancers",
    features: [
      { name: "1 Utilizador", included: true },
      { name: "100 Facturas/mês", included: true },
      { name: "Facturação", included: true },
      { name: "Gestão de Clientes", included: true },
      { name: "CRM", included: false },
      { name: "Recursos Humanos", included: false },
      { name: "Contabilidade", included: false },
      { name: "Relatórios avançados", included: false },
      { name: "Suporte prioritário", included: false },
    ],
    highlighted: false,
  },
  {
    name: "Profissional",
    price: "29.900 Kz",
    period: "/mês",
    description: "Para PMEs em crescimento",
    features: [
      { name: "5 Utilizadores", included: true },
      { name: "Facturas ilimitadas", included: true },
      { name: "Facturação", included: true },
      { name: "Gestão de Clientes", included: true },
      { name: "CRM", included: true },
      { name: "Recursos Humanos", included: true },
      { name: "Contabilidade", included: true },
      { name: "Relatórios avançados", included: true },
      { name: "Suporte prioritário", included: false },
    ],
    highlighted: true,
  },
  {
    name: "Empresarial",
    price: "79.900 Kz",
    period: "/mês",
    description: "Para grandes empresas",
    features: [
      { name: "Utilizadores ilimitados", included: true },
      { name: "Facturas ilimitadas", included: true },
      { name: "Facturação", included: true },
      { name: "Gestão de Clientes", included: true },
      { name: "CRM", included: true },
      { name: "Recursos Humanos", included: true },
      { name: "Contabilidade", included: true },
      { name: "Relatórios avançados", included: true },
      { name: "Suporte dedicado 24/7", included: true },
    ],
    highlighted: false,
  },
]

export default function PrecosPage() {
  return (
    <div className="container mx-auto px-4 py-16">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold">Planos e Preços</h1>
        <p className="mt-3 text-lg text-muted-foreground">
          Comece grátis e cresça connosco. Sem compromisso.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3 max-w-5xl mx-auto">
        {plans.map((plan) => (
          <Card
            key={plan.name}
            className={`relative ${plan.highlighted ? "border-primary shadow-lg" : ""}`}
          >
            {plan.highlighted && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground">
                  Recomendado
                </span>
              </div>
            )}
            <CardContent className="p-6 pt-8">
              <h2 className="text-xl font-bold">{plan.name}</h2>
              <p className="text-sm text-muted-foreground">{plan.description}</p>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-3xl font-bold">{plan.price}</span>
                {plan.period && <span className="text-muted-foreground">{plan.period}</span>}
              </div>
              <ul className="mt-6 space-y-3">
                {plan.features.map((f) => (
                  <li key={f.name} className="flex items-center gap-2 text-sm">
                    {f.included ? (
                      <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
                    ) : (
                      <X className="h-4 w-4 text-muted-foreground/40 shrink-0" />
                    )}
                    <span className={f.included ? "" : "text-muted-foreground/60"}>
                      {f.name}
                    </span>
                  </li>
                ))}
              </ul>
              <Button
                className="w-full mt-6"
                variant={plan.highlighted ? "default" : "outline"}
                asChild
              >
                <Link href="/registar">Começar Agora</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
