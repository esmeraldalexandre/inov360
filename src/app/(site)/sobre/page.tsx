import type { Metadata } from "next"
import { Target, Eye, Heart } from "lucide-react"

export const metadata: Metadata = { title: "Sobre Nós" }

export default function SobrePage() {
  return (
    <div className="container mx-auto px-4 py-16">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-4xl font-bold text-center">Sobre o INOV 360</h1>
        <p className="mt-4 text-lg text-muted-foreground text-center">
          Criamos tecnologia que capacita empresas angolanas a crescer de forma organizada e eficiente.
        </p>

        <div className="mt-16 space-y-12">
          <div className="flex gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <Target className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-semibold">A Nossa Missão</h2>
              <p className="mt-2 text-muted-foreground">
                Democratizar o acesso a ferramentas de gestão empresarial em Angola, oferecendo
                uma plataforma moderna, acessível e adaptada à realidade do mercado angolano.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <Eye className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-semibold">A Nossa Visão</h2>
              <p className="mt-2 text-muted-foreground">
                Ser a plataforma ERP de referência para empresas angolanas, impulsionando
                a transformação digital e a competitividade do sector empresarial nacional.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <Heart className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-semibold">Os Nossos Valores</h2>
              <p className="mt-2 text-muted-foreground">
                Inovação, Simplicidade, Confiança e Proximidade. Acreditamos que a
                tecnologia deve servir as pessoas, não complicar-lhes a vida.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
