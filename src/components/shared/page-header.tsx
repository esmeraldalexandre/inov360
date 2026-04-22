"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils/cn"
import { ArrowLeft, LayoutGrid } from "lucide-react"

interface PageHeaderProps {
  title: string
  description?: string
  children?: React.ReactNode
  className?: string
  hideBackButton?: boolean
}

export function PageHeader({ title, description, children, className, hideBackButton }: PageHeaderProps) {
  const pathname = usePathname()
  const isPainel = pathname === "/painel" || pathname === "/painel/dashboard"
  const showBack = !hideBackButton && !isPainel

  return (
    <div className={cn("space-y-3", className)}>
      {showBack && (
        <div className="flex items-center gap-2">
          <Link
            href="/painel"
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-3 w-3" />
            <LayoutGrid className="h-3 w-3" />
            Voltar ao Painel
          </Link>
        </div>
      )}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          {description && <p className="text-sm text-muted-foreground mt-1">{description}</p>}
        </div>
        {children && <div className="flex items-center gap-2 flex-wrap">{children}</div>}
      </div>
    </div>
  )
}
