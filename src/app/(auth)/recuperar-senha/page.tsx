import type { Metadata } from "next"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export const metadata: Metadata = { title: "Recuperar Palavra-passe" }

export default function RecuperarSenhaPage() {
  return (
    <>
      <div className="text-center mb-6">
        <Link href="/" className="inline-flex items-center gap-2 mb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
            I
          </div>
          <span className="text-2xl font-bold">INOV 360</span>
        </Link>
        <h1 className="text-2xl font-bold">Recuperar Palavra-passe</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Insira o seu email para receber instruções
        </p>
      </div>

      <Card>
        <CardContent className="p-6">
          <form className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Email</label>
              <Input type="email" placeholder="email@exemplo.co.ao" required />
            </div>
            <Button type="submit" className="w-full">
              Enviar Instruções
            </Button>
          </form>
        </CardContent>
      </Card>

      <p className="text-center text-sm text-muted-foreground mt-4">
        <Link href="/entrar" className="text-primary hover:underline font-medium">
          Voltar ao login
        </Link>
      </p>
    </>
  )
}
