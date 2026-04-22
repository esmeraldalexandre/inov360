"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { PageHeader } from "@/components/shared/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { createCustomer } from "@/lib/actions/customers"
import { ANGOLA_PROVINCES } from "@/lib/constants/angola-provinces"
import { Loader2, Building2, User } from "lucide-react"

export default function NovoClientePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [clientType, setClientType] = useState("company")

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    setError(null)
    formData.set("type", clientType)
    const result = await createCustomer(formData)
    if (result.error) {
      setError(result.error)
      setLoading(false)
    } else {
      router.push("/facturacao/clientes")
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Novo Cliente" description="Registar um novo cliente no sistema" />

      {error && (
        <div className="rounded-md bg-destructive/10 border border-destructive/20 p-3 text-sm text-destructive">{error}</div>
      )}

      <form action={handleSubmit}>
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main Info */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Tipo de Cliente</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setClientType("company")}
                    className={`flex-1 flex items-center gap-3 p-4 rounded-lg border-2 transition-all cursor-pointer ${clientType === "company" ? "border-primary bg-primary/5" : "border-border hover:border-muted-foreground/30"}`}
                  >
                    <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${clientType === "company" ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
                      <Building2 className="h-5 w-5" />
                    </div>
                    <div className="text-left">
                      <p className="font-medium">Empresa</p>
                      <p className="text-xs text-muted-foreground">Pessoa colectiva com NIF</p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setClientType("individual")}
                    className={`flex-1 flex items-center gap-3 p-4 rounded-lg border-2 transition-all cursor-pointer ${clientType === "individual" ? "border-primary bg-primary/5" : "border-border hover:border-muted-foreground/30"}`}
                  >
                    <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${clientType === "individual" ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
                      <User className="h-5 w-5" />
                    </div>
                    <div className="text-left">
                      <p className="font-medium">Particular</p>
                      <p className="text-xs text-muted-foreground">Pessoa singular</p>
                    </div>
                  </button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Dados Gerais</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="text-sm font-medium mb-1.5 block">
                      {clientType === "company" ? "Nome da Empresa" : "Nome Completo"} *
                    </label>
                    <Input name="name" placeholder={clientType === "company" ? "Ex: Sonangol EP" : "Ex: João Manuel da Silva"} required />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">NIF *</label>
                    <Input name="nif" placeholder={clientType === "company" ? "5400000000" : "000000000LA000"} required />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">
                      {clientType === "company" ? "Pessoa de Contacto" : "Apelido"}
                    </label>
                    <Input name="contact_person" placeholder={clientType === "company" ? "Nome do responsável" : ""} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Contactos</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Email</label>
                    <Input name="email" type="email" placeholder="email@empresa.co.ao" />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Telefone</label>
                    <Input name="phone" placeholder="+244 923 000 000" />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Telemóvel</label>
                    <Input name="mobile" placeholder="+244 912 000 000" />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Website</label>
                    <Input name="website" placeholder="www.empresa.co.ao" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Endereço</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Morada</label>
                  <Input name="address" placeholder="Rua, número, bairro" />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Cidade</label>
                    <Input name="city" placeholder="Luanda" defaultValue="Luanda" />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Província</label>
                    <select name="province" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" defaultValue="Luanda">
                      {ANGOLA_PROVINCES.map((p) => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card className="sticky top-20">
              <CardHeader>
                <CardTitle className="text-base">Condições Comerciais</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Prazo de Pagamento (dias)</label>
                  <Input name="payment_terms" type="number" defaultValue="30" min="0" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Limite de Crédito (Kz)</label>
                  <Input name="credit_limit" type="number" defaultValue="0" min="0" step="0.01" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Notas Internas</label>
                  <textarea
                    name="notes"
                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground"
                    placeholder="Observações sobre o cliente..."
                  />
                </div>

                <div className="pt-4 border-t space-y-2">
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                    {loading ? "A guardar..." : "Guardar Cliente"}
                  </Button>
                  <Button type="button" variant="outline" className="w-full" onClick={() => router.back()}>
                    Cancelar
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </div>
  )
}
