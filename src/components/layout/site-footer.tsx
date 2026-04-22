import Link from "next/link"

export function SiteFooter() {
  return (
    <footer className="border-t bg-muted/30">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
                I
              </div>
              <span className="text-lg font-bold">INOV 360</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Gestão inteligente para empresas angolanas. Facturação, CRM, RH e
              Contabilidade num só lugar.
            </p>
          </div>

          {/* Produto */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold">Produto</h4>
            <nav className="flex flex-col gap-2">
              <Link href="/funcionalidades" className="text-sm text-muted-foreground hover:text-foreground">
                Funcionalidades
              </Link>
              <Link href="/precos" className="text-sm text-muted-foreground hover:text-foreground">
                Preços
              </Link>
              <Link href="/sobre" className="text-sm text-muted-foreground hover:text-foreground">
                Sobre Nós
              </Link>
            </nav>
          </div>

          {/* Módulos */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold">Módulos</h4>
            <nav className="flex flex-col gap-2">
              <span className="text-sm text-muted-foreground">Facturação</span>
              <span className="text-sm text-muted-foreground">CRM</span>
              <span className="text-sm text-muted-foreground">Recursos Humanos</span>
              <span className="text-sm text-muted-foreground">Contabilidade</span>
            </nav>
          </div>

          {/* Contacto */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold">Contacto</h4>
            <div className="flex flex-col gap-2 text-sm text-muted-foreground">
              <p>Luanda, Angola</p>
              <p>info@inov360.ao</p>
              <p>+244 923 000 000</p>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t pt-8 text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} INOV 360. Todos os direitos reservados.</p>
        </div>
      </div>
    </footer>
  )
}
