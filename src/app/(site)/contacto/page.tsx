import type { Metadata } from "next"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { MapPin, Phone, Mail } from "lucide-react"

export const metadata: Metadata = { title: "Contacto" }

export default function ContactoPage() {
  return (
    <div className="container mx-auto px-4 py-16">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold">Contacte-nos</h1>
        <p className="mt-3 text-lg text-muted-foreground">
          Estamos aqui para ajudar. Fale connosco.
        </p>
      </div>

      <div className="grid gap-8 md:grid-cols-2 max-w-4xl mx-auto">
        {/* Form */}
        <Card>
          <CardContent className="p-6">
            <h2 className="text-xl font-semibold mb-4">Envie uma mensagem</h2>
            <form className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Nome</label>
                  <Input placeholder="O seu nome" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Empresa</label>
                  <Input placeholder="Nome da empresa" />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Email</label>
                <Input type="email" placeholder="email@exemplo.co.ao" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Telefone</label>
                <Input placeholder="+244 9XX XXX XXX" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Mensagem</label>
                <textarea
                  className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  placeholder="Como podemos ajudar?"
                />
              </div>
              <Button type="submit" className="w-full">
                Enviar Mensagem
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Contact Info */}
        <div className="space-y-6">
          <div className="flex gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <MapPin className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold">Morada</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Rua da Missão, Edifício INOV<br />
                Luanda, Angola
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <Phone className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold">Telefone</h3>
              <p className="text-sm text-muted-foreground mt-1">+244 923 000 000</p>
              <p className="text-sm text-muted-foreground">+244 222 000 000</p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <Mail className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold">Email</h3>
              <p className="text-sm text-muted-foreground mt-1">info@inov360.ao</p>
              <p className="text-sm text-muted-foreground">suporte@inov360.ao</p>
            </div>
          </div>

          <Card className="mt-8">
            <CardContent className="p-6">
              <h3 className="font-semibold mb-2">Horário de Atendimento</h3>
              <div className="space-y-1 text-sm text-muted-foreground">
                <p>Segunda a Sexta: 08:00 - 17:00</p>
                <p>Sábado: 08:00 - 12:00</p>
                <p>Domingo: Encerrado</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
