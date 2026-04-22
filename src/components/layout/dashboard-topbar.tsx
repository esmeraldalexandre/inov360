"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { Bell, Search, Menu, LogOut, User, Settings, HelpCircle, Keyboard, Circle, Sparkles, MessageCircle, FileText, AlertTriangle, CheckCircle2, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useState, useRef, useEffect } from "react"
import { signOut } from "@/lib/actions/auth"
import { NAV_ITEMS } from "@/lib/constants/nav-items"

interface DashboardTopbarProps {
  onMenuClick: () => void
}

interface Notification { id: string; icon: "bell" | "file" | "warning" | "check"; title: string; desc: string; time: string; unread: boolean; href?: string }
interface Message { id: string; from: string; initials: string; text: string; time: string; unread: boolean }

// Extra searchable items (non-sidebar modules)
const EXTRA_ITEMS = [
  { title: "Site", href: "/site", category: "Site" },
  { title: "e-Commerce", href: "/ecommerce", category: "Site" },
  { title: "Blog", href: "/blog", category: "Site" },
  { title: "Fórum", href: "/forum", category: "Site" },
  { title: "e-Learning", href: "/elearning", category: "Site" },
  { title: "Chat ao Vivo", href: "/chat", category: "Site" },
  { title: "MKT Automação", href: "/marketing/automacao", category: "Marketing" },
  { title: "Marketing Email", href: "/marketing/email", category: "Marketing" },
  { title: "Marketing SMS", href: "/marketing/sms", category: "Marketing" },
  { title: "Redes Sociais", href: "/marketing/redes-sociais", category: "Marketing" },
  { title: "Eventos", href: "/marketing/eventos", category: "Marketing" },
  { title: "Pesquisa", href: "/marketing/pesquisas", category: "Marketing" },
  { title: "TI — Suporte", href: "/ti", category: "TI" },
  { title: "Apoio Jurídico", href: "/juridico", category: "Jurídico" },
  { title: "Aprovações", href: "/aprovacoes", category: "Sistema" },
  { title: "Config. Facturas", href: "/definicoes/facturacao", category: "Sistema" },
  { title: "Utilizadores", href: "/definicoes/utilizadores", category: "Sistema" },
  { title: "Mapas IRT/INSS", href: "/rh/mapas-fiscais", category: "RH" },
  { title: "Actividades RH", href: "/rh/actividades", category: "RH" },
  { title: "Imobilizados", href: "/contabilidade/imobilizados", category: "Contabilidade" },
  { title: "Requisições Internas", href: "/compras/requisicoes", category: "Compras" },
]

export function DashboardTopbar({ onMenuClick }: DashboardTopbarProps) {
  const router = useRouter()
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [showNotif, setShowNotif] = useState(false)
  const [showMsgs, setShowMsgs] = useState(false)
  const [showAI, setShowAI] = useState(false)
  const [aiPrompt, setAiPrompt] = useState("")
  const [aiResponse, setAiResponse] = useState("")
  const [searchQuery, setSearchQuery] = useState("")
  const [showSearch, setShowSearch] = useState(false)
  const [selectedIdx, setSelectedIdx] = useState(0)
  const menuRef = useRef<HTMLDivElement>(null)
  const notifRef = useRef<HTMLDivElement>(null)
  const msgsRef = useRef<HTMLDivElement>(null)
  const aiRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLDivElement>(null)

  // Build searchable list from nav items + extras
  const allItems = [
    ...NAV_ITEMS.flatMap(g => g.items.map(i => ({ title: i.title, href: i.href, category: g.label || "Geral" }))),
    ...EXTRA_ITEMS,
  ]

  const searchResults = searchQuery.trim() === "" ? [] : allItems.filter(item =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.category.toLowerCase().includes(searchQuery.toLowerCase())
  ).slice(0, 10)

  const [notifications, setNotifications] = useState<Notification[]>([
    { id: "1", icon: "file", title: "Nova factura emitida", desc: "FT 2026/00045 — Sonangol EP (1.250.000 Kz)", time: "Há 5 min", unread: true, href: "/facturacao/facturas" },
    { id: "2", icon: "check", title: "Pagamento recebido", desc: "TAAG Airlines — 890.000 Kz", time: "Há 15 min", unread: true, href: "/facturacao/pagamentos" },
    { id: "3", icon: "warning", title: "Factura vencida", desc: "FT 2026/00043 — Unitel SA (2.100.000 Kz)", time: "Há 1 hora", unread: true, href: "/facturacao/facturas" },
    { id: "4", icon: "bell", title: "Aprovação pendente", desc: "3 compras aguardam aprovação", time: "Há 2 horas", unread: false, href: "/aprovacoes" },
    { id: "5", icon: "file", title: "Stock baixo", desc: "5 artigos abaixo do mínimo", time: "Ontem", unread: false, href: "/inventario/stock" },
  ])

  const [messages, setMessages] = useState<Message[]>([
    { id: "1", from: "Maria Santos", initials: "MS", text: "Bom dia, preciso da aprovação da compra...", time: "Há 10 min", unread: true },
    { id: "2", from: "José Ferreira", initials: "JF", text: "Factura da Sonangol já foi emitida?", time: "Há 30 min", unread: true },
    { id: "3", from: "Contabilidade", initials: "CT", text: "Fecho do mês está pronto para revisão", time: "Há 1 hora", unread: true },
    { id: "4", from: "RH", initials: "RH", text: "Folha de pagamento processada", time: "Há 2 horas", unread: false },
    { id: "5", from: "TI", initials: "TI", text: "Manutenção agendada para sábado", time: "Ontem", unread: false },
  ])

  const unreadNotif = notifications.filter(n => n.unread).length
  const unreadMsgs = messages.filter(m => m.unread).length

  function markAllRead() { setNotifications(notifications.map(n => ({ ...n, unread: false }))) }
  function clearNotif(id: string) { setNotifications(notifications.filter(n => n.id !== id)) }
  function markAllMsgsRead() { setMessages(messages.map(m => ({ ...m, unread: false }))) }

  function handleAISubmit() {
    if (!aiPrompt.trim()) return
    // Simulated AI response based on keywords
    const p = aiPrompt.toLowerCase()
    let response = ""
    if (p.includes("factura") || p.includes("vender")) response = "Para criar uma nova factura, vá a Facturação → Facturas → Nova Factura. Preencha o cliente, artigos e clique em 'Emitir'."
    else if (p.includes("cliente")) response = "Pode gerir clientes em Facturação → Clientes. Veja extratos, pendências e pagamentos."
    else if (p.includes("compra")) response = "Aceda a Compras para registar facturas de fornecedores e requisições internas."
    else if (p.includes("relatório") || p.includes("relatorio")) response = "Os relatórios financeiros estão em Contabilidade → Relatórios. Mostram vendas, compras e resultado."
    else if (p.includes("ajuda")) response = "Sou o assistente INOV AI. Posso ajudar com facturação, clientes, compras, relatórios e muito mais. Pergunte!"
    else response = `Recebi a sua pergunta: "${aiPrompt}". Estou a processar... Para questões específicas, consulte a Central de Ajuda.`
    setAiResponse(response)
  }

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node
      if (menuRef.current && !menuRef.current.contains(target)) setShowUserMenu(false)
      if (notifRef.current && !notifRef.current.contains(target)) setShowNotif(false)
      if (msgsRef.current && !msgsRef.current.contains(target)) setShowMsgs(false)
      if (aiRef.current && !aiRef.current.contains(target)) setShowAI(false)
      if (searchRef.current && !searchRef.current.contains(target)) setShowSearch(false)
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const notifIcons = { bell: Bell, file: FileText, warning: AlertTriangle, check: CheckCircle2 }
  const notifColors = { bell: "text-blue-500", file: "text-purple-500", warning: "text-red-500", check: "text-green-500" }

  return (
    <header className="sticky top-0 z-30 flex h-12 items-center gap-3 border-b bg-sidebar text-sidebar-foreground px-3 sm:px-4">
      <Button variant="ghost" size="icon" className="lg:hidden text-sidebar-foreground hover:bg-sidebar-accent h-8 w-8" onClick={onMenuClick}>
        <Menu className="h-4 w-4" />
      </Button>

      <Link href="/painel" className="flex items-center gap-1.5 mr-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-[10px] font-bold text-primary-foreground">I</div>
        <span className="hidden sm:inline text-sm font-semibold text-sidebar-foreground">INOV 360</span>
      </Link>

      <div className="relative flex-1 max-w-sm" ref={searchRef}>
        <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-sidebar-foreground/50 pointer-events-none" />
        <input
          value={searchQuery}
          onChange={(e) => { setSearchQuery(e.target.value); setShowSearch(true); setSelectedIdx(0) }}
          onFocus={() => setShowSearch(true)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setSelectedIdx(Math.min(selectedIdx + 1, searchResults.length - 1)) }
            else if (e.key === "ArrowUp") { e.preventDefault(); setSelectedIdx(Math.max(selectedIdx - 1, 0)) }
            else if (e.key === "Enter" && searchResults[selectedIdx]) {
              router.push(searchResults[selectedIdx].href)
              setSearchQuery("")
              setShowSearch(false)
            } else if (e.key === "Escape") {
              setSearchQuery("")
              setShowSearch(false)
            }
          }}
          placeholder="Pesquisar módulos, páginas..."
          className="h-8 w-full rounded-md bg-sidebar-accent/50 border border-sidebar-accent pl-8 pr-8 text-sm text-sidebar-foreground placeholder:text-sidebar-foreground/40 focus:outline-none focus:ring-1 focus:ring-primary"
        />
        {searchQuery && (
          <button onClick={() => { setSearchQuery(""); setShowSearch(false) }} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-sidebar-foreground/50 hover:text-sidebar-foreground cursor-pointer">
            <X className="h-3 w-3" />
          </button>
        )}

        {showSearch && searchQuery.trim() !== "" && (
          <div className="absolute left-0 right-0 top-full mt-1 w-full rounded-md border bg-popover text-popover-foreground shadow-xl z-50 max-h-96 overflow-y-auto">
            {searchResults.length === 0 ? (
              <div className="p-4 text-sm text-muted-foreground text-center">
                Nenhum resultado para &quot;{searchQuery}&quot;
              </div>
            ) : (
              <>
                <div className="px-3 py-2 text-[10px] font-semibold text-muted-foreground uppercase border-b">
                  {searchResults.length} resultado(s)
                </div>
                {searchResults.map((item, i) => (
                  <button
                    key={item.href + i}
                    onClick={() => { router.push(item.href); setSearchQuery(""); setShowSearch(false) }}
                    onMouseEnter={() => setSelectedIdx(i)}
                    className={"flex items-center gap-3 w-full px-3 py-2.5 text-left hover:bg-accent cursor-pointer " + (selectedIdx === i ? "bg-accent" : "")}
                  >
                    <Search className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{item.title}</p>
                      <p className="text-[10px] text-muted-foreground">{item.category} · {item.href}</p>
                    </div>
                  </button>
                ))}
              </>
            )}
            <div className="border-t px-3 py-1.5 text-[10px] text-muted-foreground flex items-center justify-between">
              <span>↑↓ Navegar · ↵ Abrir · Esc Fechar</span>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-1 ml-auto">
        {/* AI Assistant */}
        <div className="relative" ref={aiRef}>
          <Button variant="ghost" size="icon" className="relative text-sidebar-foreground hover:bg-sidebar-accent h-8 w-8" onClick={() => { setShowAI(!showAI); setShowNotif(false); setShowMsgs(false) }}>
            <Sparkles className="h-4 w-4 text-red-400" />
          </Button>
          {showAI && (
            <div className="absolute right-0 top-full mt-2 w-96 rounded-md border bg-popover text-popover-foreground shadow-xl z-50">
              <div className="p-4 border-b bg-gradient-to-r from-red-50 to-orange-50">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-red-500" />
                  <h3 className="font-semibold">INOV AI Assistant</h3>
                </div>
                <p className="text-xs text-muted-foreground mt-1">Pergunte qualquer coisa sobre o sistema</p>
              </div>
              <div className="p-4 space-y-3">
                <textarea value={aiPrompt} onChange={e => setAiPrompt(e.target.value)} placeholder="Como criar uma factura? Como ver clientes pendentes?" className="w-full min-h-[80px] rounded-md border border-input bg-background px-3 py-2 text-sm" />
                <Button size="sm" onClick={handleAISubmit} className="w-full"><Sparkles className="h-3 w-3" /> Perguntar</Button>
                {aiResponse && (
                  <div className="rounded-md bg-muted p-3 text-sm">
                    <p className="text-xs font-semibold text-primary mb-1">INOV AI:</p>
                    <p>{aiResponse}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <Button variant="ghost" size="icon" className="relative text-sidebar-foreground hover:bg-sidebar-accent h-8 w-8" onClick={() => { setShowNotif(!showNotif); setShowMsgs(false); setShowAI(false) }}>
            <Bell className="h-4 w-4" />
            {unreadNotif > 0 && <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-yellow-500 text-[9px] font-bold text-black">{unreadNotif}</span>}
          </Button>
          {showNotif && (
            <div className="absolute right-0 top-full mt-2 w-96 rounded-md border bg-popover text-popover-foreground shadow-xl z-50">
              <div className="flex items-center justify-between p-3 border-b">
                <h3 className="font-semibold text-sm">Notificações</h3>
                <button onClick={markAllRead} className="text-xs text-primary hover:underline cursor-pointer">Marcar todas como lidas</button>
              </div>
              <div className="max-h-96 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="p-6 text-sm text-muted-foreground text-center">Sem notificações</p>
                ) : notifications.map(n => {
                  const Icon = notifIcons[n.icon]
                  const content = (
                    <div className={"flex items-start gap-3 p-3 hover:bg-muted/50 border-b last:border-0 cursor-pointer " + (n.unread ? "bg-primary/5" : "")}>
                      <div className={"flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted " + notifColors[n.icon]}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium leading-tight">{n.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{n.desc}</p>
                        <p className="text-[10px] text-muted-foreground mt-1">{n.time}</p>
                      </div>
                      <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); clearNotif(n.id) }} className="text-muted-foreground hover:text-foreground cursor-pointer">
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  )
                  return n.href ? <Link key={n.id} href={n.href} onClick={() => setShowNotif(false)}>{content}</Link> : <div key={n.id}>{content}</div>
                })}
              </div>
              <div className="p-2 border-t text-center">
                <Link href="#" className="text-xs text-primary hover:underline">Ver todas as notificações</Link>
              </div>
            </div>
          )}
        </div>

        {/* Messages */}
        <div className="relative" ref={msgsRef}>
          <Button variant="ghost" size="icon" className="relative text-sidebar-foreground hover:bg-sidebar-accent h-8 w-8" onClick={() => { setShowMsgs(!showMsgs); setShowNotif(false); setShowAI(false) }}>
            <MessageCircle className="h-4 w-4" />
            {unreadMsgs > 0 && <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-green-500 text-[9px] font-bold text-white">{unreadMsgs}</span>}
          </Button>
          {showMsgs && (
            <div className="absolute right-0 top-full mt-2 w-96 rounded-md border bg-popover text-popover-foreground shadow-xl z-50">
              <div className="flex items-center justify-between p-3 border-b">
                <h3 className="font-semibold text-sm">Mensagens</h3>
                <button onClick={markAllMsgsRead} className="text-xs text-primary hover:underline cursor-pointer">Marcar todas como lidas</button>
              </div>
              <div className="max-h-96 overflow-y-auto">
                {messages.map(m => (
                  <div key={m.id} className={"flex items-start gap-3 p-3 hover:bg-muted/50 border-b last:border-0 cursor-pointer " + (m.unread ? "bg-primary/5" : "")}>
                    <Avatar className="h-9 w-9 shrink-0">
                      <AvatarFallback className="bg-primary text-primary-foreground text-xs">{m.initials}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium">{m.from}</p>
                        <p className="text-[10px] text-muted-foreground">{m.time}</p>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5 truncate">{m.text}</p>
                    </div>
                    {m.unread && <div className="h-2 w-2 rounded-full bg-primary shrink-0 mt-2" />}
                  </div>
                ))}
              </div>
              <div className="p-2 border-t text-center">
                <Link href="#" className="text-xs text-primary hover:underline">Ver todas as mensagens</Link>
              </div>
            </div>
          )}
        </div>

        <span className="hidden md:inline text-xs text-sidebar-foreground/70 mx-1">INOV Holding</span>

        {/* User Menu */}
        <div className="relative" ref={menuRef}>
          <button onClick={() => { setShowUserMenu(!showUserMenu); setShowNotif(false); setShowMsgs(false); setShowAI(false) }} className="flex items-center rounded-full hover:ring-2 hover:ring-sidebar-accent transition-all cursor-pointer">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="bg-green-600 text-white text-xs font-semibold">AD</AvatarFallback>
            </Avatar>
          </button>

          {showUserMenu && (
            <div className="absolute right-0 top-full mt-2 w-56 rounded-md border bg-popover text-popover-foreground p-1 shadow-xl z-50">
              <Link href="#" className="flex w-full items-center justify-between rounded-sm px-3 py-2 text-sm hover:bg-accent transition-colors" onClick={() => setShowUserMenu(false)}>
                <span className="flex items-center gap-2"><HelpCircle className="h-4 w-4" /> Ajuda</span>
              </Link>
              <button className="flex w-full items-center justify-between rounded-sm px-3 py-2 text-sm hover:bg-accent transition-colors cursor-pointer">
                <span className="flex items-center gap-2"><Keyboard className="h-4 w-4" /> Shortcuts</span>
                <kbd className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded">CTRL+K</kbd>
              </button>
              <div className="my-1 h-px bg-border" />
              <div className="flex items-center gap-2 px-3 py-2 text-sm">
                <Circle className="h-3 w-3 fill-green-500 text-green-500" />
                <span>Online</span>
              </div>
              <div className="my-1 h-px bg-border" />
              <Link href="/definicoes" className="flex w-full items-center gap-2 rounded-sm px-3 py-2 text-sm hover:bg-accent transition-colors" onClick={() => setShowUserMenu(false)}>
                <User className="h-4 w-4" /> As Minhas Preferências
              </Link>
              <Link href="/definicoes" className="flex w-full items-center gap-2 rounded-sm px-3 py-2 text-sm hover:bg-accent transition-colors" onClick={() => setShowUserMenu(false)}>
                <Settings className="h-4 w-4" /> Minha Conta INOV 360
              </Link>
              <div className="my-1 h-px bg-border" />
              <form action={signOut}>
                <button type="submit" className="flex w-full items-center gap-2 rounded-sm px-3 py-2 text-sm text-destructive hover:bg-accent transition-colors cursor-pointer">
                  <LogOut className="h-4 w-4" /> Terminar Sessão
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
