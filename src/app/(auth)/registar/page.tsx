"use client"

import Link from "next/link"
import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { signUp } from "@/lib/actions/auth"
import { Loader2 } from "lucide-react"

export default function RegistarPage() {
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(formData: FormData) {
    setError(null)
    setLoading(true)
    const result = await signUp(formData)
    if (result?.error) {
      setError(result.error)
      setLoading(false)
    }
  }

  return (
    <>
      <div className="text-center mb-6">
        <Link href="/" className="inline-flex items-center gap-2 mb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
            I
          </div>
          <span className="text-2xl font-bold">INOV 360</span>
        </Link>
        <h1 className="text-2xl font-bold">Criar Conta</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Comece a usar o INOV 360 gratuitamente
        </p>
      </div>

      <Card>
        <CardContent className="p-6">
          <form action={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-md bg-destructive/10 border border-destructive/20 p-3 text-sm text-destructive">
                {error}
              </div>
            )}
            <div className="grid gap-4 grid-cols-2">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Nome</label>
                <Input name="firstName" placeholder="Primeiro nome" required />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Apelido</label>
                <Input name="lastName" placeholder="Apelido" required />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Nome da Empresa</label>
              <Input name="company" placeholder="A sua empresa" required />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Email</label>
              <Input name="email" type="email" placeholder="email@exemplo.co.ao" required />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Palavra-passe</label>
              <Input name="password" type="password" placeholder="Mínimo 6 caracteres" required minLength={6} />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading ? "A criar conta..." : "Criar Conta"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <p className="text-center text-sm text-muted-foreground mt-4">
        Já tem conta?{" "}
        <Link href="/entrar" className="text-primary hover:underline font-medium">
          Entrar
        </Link>
      </p>
    </>
  )
}
