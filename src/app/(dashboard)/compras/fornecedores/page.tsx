"use client"

import { useEffect, useState } from "react"
import { PageHeader } from "@/components/shared/page-header"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { EmptyState } from "@/components/shared/empty-state"
import { getSuppliers, createSupplier } from "@/lib/actions/suppliers"
import { ANGOLA_PROVINCES } from "@/lib/constants/angola-provinces"
import { Plus, Truck, Search, Loader2 } from "lucide-react"

interface Supplier {
  id: string; name: string; nif: string | null; email: string | null; phone: string | null; city: string | null; is_active: boolean
}

export default function FornecedoresPage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => { loadSuppliers() }, [])

  async function loadSuppliers() {
    const res = await getSuppliers()
    if (res.data) setSuppliers(res.data as Supplier[])
    setLoading(false)
  }

  async function handleSubmit(formData: FormData) {
    setSaving(true); setError(null)
    const result = await createSupplier(formData)
    if (result.error) { setError(result.error); setSaving(false) }
    else { setShowForm(false); setSaving(false); await loadSuppliers() }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Fornecedores" description="Base de dados de fornecedores">
        <Button onClick={() => setShowForm(!showForm)}><Plus className="h-4 w-4" /> Novo Fornecedor</Button>
      </PageHeader>

      {showForm && (
        <Card className="border-primary/20">
          <CardContent className="p-6">
            {error && <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive mb-4">{error}</div>}
            <form action={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div><label className="text-sm font-medium mb-1.5 block">Nome *</label><Input name="name" required placeholder="Nome do fornecedor" /></div>
                <div><label className="text-sm font-medium mb-1.5 block">NIF</label><Input name="nif" placeholder="5400000000" /></div>
                <div><label className="text-sm font-medium mb-1.5 block">Email</label><Input name="email" type="email" placeholder="email@fornecedor.ao" /></div>
                <div><label className="text-sm font-medium mb-1.5 block">Telefone</label><Input name="phone" placeholder="+244 923 000 000" /></div>
                <div><label className="text-sm font-medium mb-1.5 block">Pessoa de Contacto</label><Input name="contact_person" /></div>
                <div><label className="text-sm font-medium mb-1.5 block">Morada</label><Input name="address" /></div>
                <div><label className="text-sm font-medium mb-1.5 block">Cidade</label><Input name="city" defaultValue="Luanda" /></div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Província</label>
                  <select name="province" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" defaultValue="Luanda">
                    {ANGOLA_PROVINCES.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div><label className="text-sm font-medium mb-1.5 block">IBAN Bancário</label><Input name="bank_iban" placeholder="AO06..." /></div>
              </div>
              <div className="flex gap-3">
                <Button type="submit" disabled={saving}>{saving && <Loader2 className="h-4 w-4 animate-spin" />}{saving ? "A guardar..." : "Guardar"}</Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancelar</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {!loading && suppliers.length === 0 && !showForm ? (
        <EmptyState icon={Truck} title="Sem fornecedores" description="Adicione os seus fornecedores." actionLabel="Adicionar Fornecedor" onAction={() => setShowForm(true)} />
      ) : suppliers.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left">
                    <th className="pb-3 font-medium text-muted-foreground">Nome</th>
                    <th className="pb-3 font-medium text-muted-foreground">NIF</th>
                    <th className="pb-3 font-medium text-muted-foreground">Email</th>
                    <th className="pb-3 font-medium text-muted-foreground">Telefone</th>
                    <th className="pb-3 font-medium text-muted-foreground">Cidade</th>
                  </tr>
                </thead>
                <tbody>
                  {suppliers.map((s) => (
                    <tr key={s.id} className="border-b last:border-0 hover:bg-muted/50">
                      <td className="py-3 font-medium">{s.name}</td>
                      <td className="py-3 text-muted-foreground">{s.nif || "-"}</td>
                      <td className="py-3 text-muted-foreground">{s.email || "-"}</td>
                      <td className="py-3 text-muted-foreground">{s.phone || "-"}</td>
                      <td className="py-3 text-muted-foreground">{s.city || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
