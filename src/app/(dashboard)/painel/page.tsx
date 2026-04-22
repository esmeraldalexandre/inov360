"use client"

import Link from "next/link"
import {
  FileText, Receipt, ShoppingCart, CreditCard, Truck, ClipboardList,
  Package, Warehouse, FileSpreadsheet, Target, UserPlus, Handshake, Phone,
  Landmark, BookOpen, Calculator, PackageOpen, Wallet,
  UserCog, CalendarDays, Award, Shield, Users,
  BarChart3, CheckSquare, LayoutDashboard, Globe, Wrench, Settings,
  Calendar, Heart, Mail, PenTool, Headphones, LineChart, Monitor, Scale,
  MessageCircle, ShoppingBag, BookMarked, GraduationCap, MessageSquare,
  Send, Smartphone, MapPin, ClipboardCheck, Star, Car, Search,
  Wifi, PhoneCall,
  type LucideIcon,
} from "lucide-react"

interface Module {
  name: string
  desc: string
  icon: LucideIcon
  href: string
  color: string // bg gradient for icon
}

interface Category {
  title: string
  modules: Module[]
}

const categories: Category[] = [
  {
    title: "Site",
    modules: [
      { name: "Site", desc: "Criador de sites comerciais", icon: Globe, href: "/site", color: "from-cyan-400 to-blue-500" },
      { name: "e-Commerce", desc: "Venda seus produtos on-line", icon: ShoppingBag, href: "/ecommerce", color: "from-purple-500 to-pink-500" },
      { name: "Blog", desc: "Publique anúncios e notícias", icon: BookMarked, href: "/blog", color: "from-blue-400 to-indigo-500" },
      { name: "Fórum", desc: "FAQ com perguntas e respostas", icon: MessageSquare, href: "/forum", color: "from-teal-400 to-cyan-500" },
      { name: "e-Learning", desc: "Gerencie e publique cursos", icon: GraduationCap, href: "/elearning", color: "from-teal-500 to-green-500" },
      { name: "Chat ao Vivo", desc: "Converse com visitantes do site", icon: MessageCircle, href: "/chat", color: "from-pink-400 to-rose-500" },
    ],
  },
  {
    title: "Marketing",
    modules: [
      { name: "MKT: Automação", desc: "Campanhas automatizadas em massa", icon: Send, href: "/marketing/automacao", color: "from-purple-400 to-pink-500" },
      { name: "Marketing Email", desc: "Criar, enviar e rastrear e-mails", icon: Mail, href: "/marketing/email", color: "from-blue-500 to-cyan-400" },
      { name: "Marketing SMS", desc: "Crie, envie e rastreie SMSs", icon: Smartphone, href: "/marketing/sms", color: "from-teal-500 to-green-400" },
      { name: "Redes Sociais", desc: "Gerencie redes sociais e visitantes", icon: Heart, href: "/marketing/redes-sociais", color: "from-orange-400 to-pink-500" },
      { name: "Eventos", desc: "Publique eventos e venda ingressos", icon: MapPin, href: "/marketing/eventos", color: "from-red-400 to-orange-500" },
      { name: "Pesquisa", desc: "Envie pesquisas em tempo real", icon: Search, href: "/marketing/pesquisas", color: "from-blue-400 to-cyan-500" },
    ],
  },
  {
    title: "Vendas",
    modules: [
      { name: "Facturação", desc: "Emita facturas e proformas AGT", icon: FileText, href: "/facturacao/facturas", color: "from-blue-500 to-indigo-500" },
      { name: "Orçamentos", desc: "Crie e envie orçamentos", icon: Receipt, href: "/facturacao/orcamentos", color: "from-teal-500 to-cyan-500" },
      { name: "Encomendas", desc: "Gestão de encomendas de venda", icon: ShoppingCart, href: "/facturacao/encomendas", color: "from-orange-500 to-amber-500" },
      { name: "Clientes", desc: "Conta corrente e pendentes", icon: Users, href: "/facturacao/clientes", color: "from-violet-500 to-purple-500" },
      { name: "Pagamentos", desc: "Recebimentos e pagamentos", icon: CreditCard, href: "/facturacao/pagamentos", color: "from-green-500 to-emerald-500" },
      { name: "Tesouraria", desc: "Contas bancárias e saldos", icon: Wallet, href: "/facturacao/contas-bancarias", color: "from-emerald-500 to-teal-500" },
    ],
  },
  {
    title: "Compras",
    modules: [
      { name: "Facturas Compra", desc: "Facturas de fornecedores", icon: ClipboardList, href: "/compras", color: "from-orange-500 to-red-500" },
      { name: "Fornecedores", desc: "Base de dados de fornecedores", icon: Truck, href: "/compras/fornecedores", color: "from-amber-500 to-orange-500" },
      { name: "Requisições", desc: "Requisições internas de compra", icon: ClipboardCheck, href: "/compras/requisicoes", color: "from-blue-500 to-indigo-500" },
    ],
  },
  {
    title: "Inventário",
    modules: [
      { name: "Artigos", desc: "Catálogo de bens e serviços", icon: Package, href: "/inventario/artigos", color: "from-orange-400 to-amber-500" },
      { name: "Stock", desc: "Posição actual de inventário", icon: Warehouse, href: "/inventario/stock", color: "from-teal-500 to-green-500" },
      { name: "Movimentos", desc: "Entradas, saídas e ajustes", icon: FileSpreadsheet, href: "/inventario/movimentos", color: "from-blue-500 to-cyan-500" },
    ],
  },
  {
    title: "CRM",
    modules: [
      { name: "Pipeline", desc: "Funil de vendas Kanban", icon: Target, href: "/crm", color: "from-green-500 to-emerald-500" },
      { name: "Leads", desc: "Capture potenciais clientes", icon: UserPlus, href: "/crm/leads", color: "from-blue-500 to-indigo-500" },
      { name: "Oportunidades", desc: "Negócios em curso", icon: Handshake, href: "/crm/oportunidades", color: "from-teal-500 to-cyan-500" },
      { name: "Contactos", desc: "Base de contactos comerciais", icon: Phone, href: "/crm/contactos", color: "from-purple-500 to-pink-500" },
    ],
  },
  {
    title: "Recursos Humanos",
    modules: [
      { name: "Funcionários", desc: "Centralize informações dos funcionários", icon: UserCog, href: "/rh/funcionarios", color: "from-purple-400 to-blue-500" },
      { name: "Recrutamento", desc: "Acompanhe funil de recrutamento", icon: Users, href: "#", color: "from-teal-500 to-cyan-500" },
      { name: "Folga", desc: "Férias remuneradas e solicitações", icon: CalendarDays, href: "/rh/ferias", color: "from-purple-500 to-pink-500" },
      { name: "Avaliações", desc: "Avalie seus funcionários", icon: Star, href: "#", color: "from-yellow-400 to-orange-500" },
      { name: "Indicações", desc: "Divulgue vagas de emprego", icon: Award, href: "#", color: "from-pink-400 to-rose-500" },
      { name: "Frota", desc: "Gerencie frota e custos de carro", icon: Car, href: "#", color: "from-indigo-500 to-purple-500" },
      { name: "Folha Pagamento", desc: "Processamento salarial IRT/INSS", icon: Wallet, href: "/rh/folha-pagamento", color: "from-green-500 to-emerald-500" },
      { name: "Mapas IRT/INSS", desc: "Extracção de mapas fiscais", icon: Shield, href: "/rh/mapas-fiscais", color: "from-blue-500 to-indigo-500" },
      { name: "Actividades", desc: "Programas motivacionais", icon: Award, href: "/rh/actividades", color: "from-orange-400 to-pink-400" },
    ],
  },
  {
    title: "Contabilidade & Finanças",
    modules: [
      { name: "Contabilidade", desc: "Visão geral contabilística", icon: Landmark, href: "/contabilidade", color: "from-teal-500 to-green-600" },
      { name: "Plano de Contas", desc: "PGCA angolano hierárquico", icon: BookOpen, href: "/contabilidade/plano-contas", color: "from-fuchsia-500 to-pink-500" },
      { name: "Lançamentos", desc: "Movimentos contabilísticos", icon: FileSpreadsheet, href: "/contabilidade/lancamentos", color: "from-blue-500 to-indigo-500" },
      { name: "Relatórios", desc: "Balancete, Balanço, DR", icon: BarChart3, href: "/contabilidade/relatorios", color: "from-green-500 to-teal-500" },
      { name: "Impostos", desc: "IVA, IRT, INSS, declarações", icon: Calculator, href: "/contabilidade/impostos", color: "from-red-500 to-orange-500" },
      { name: "Imobilizados", desc: "Activos fixos — Lei 207/15", icon: PackageOpen, href: "/contabilidade/imobilizados", color: "from-amber-500 to-yellow-500" },
    ],
  },
  {
    title: "TI & Jurídico",
    modules: [
      { name: "TI", desc: "Suporte técnico e infraestrutura", icon: Monitor, href: "/ti", color: "from-cyan-500 to-blue-500" },
      { name: "Apoio Jurídico", desc: "Processos, contratos, compliance", icon: Scale, href: "/juridico", color: "from-amber-500 to-orange-500" },
    ],
  },
  {
    title: "Produtividade",
    modules: [
      { name: "Mensagens", desc: "Chat, e-mail e canais privados", icon: MessageCircle, href: "#", color: "from-orange-500 to-red-500" },
      { name: "Aprovações", desc: "Crie e valide solicitações", icon: CheckSquare, href: "/aprovacoes", color: "from-teal-500 to-green-500" },
      { name: "IoT", desc: "Modelos para suporte à IoT", icon: Wifi, href: "#", color: "from-blue-500 to-cyan-500" },
      { name: "VOIP", desc: "Fazer e receber ligações", icon: PhoneCall, href: "#", color: "from-teal-400 to-green-500" },
      { name: "Conhecimento", desc: "Gerencie base de conhecimento", icon: BookMarked, href: "#", color: "from-indigo-500 to-purple-500" },
      { name: "Dashboard", desc: "Visão geral com KPIs", icon: LayoutDashboard, href: "/painel/dashboard", color: "from-blue-500 to-violet-500" },
      { name: "Config. Facturas", desc: "Séries, AGT, numeração", icon: Wrench, href: "/definicoes/facturacao", color: "from-gray-500 to-slate-600" },
      { name: "Definições", desc: "Configurações gerais", icon: Settings, href: "/definicoes", color: "from-slate-500 to-gray-600" },
    ],
  },
]

export default function PainelPage() {
  return (
    <div className="-m-4 sm:-m-6">
      <div className="bg-gradient-to-b from-slate-50 to-white dark:from-slate-950 dark:to-background py-8 px-6">
        <div className="max-w-6xl mx-auto space-y-12">
          {categories.map((cat) => (
            <div key={cat.title}>
              <h2 className="text-[22px] font-bold italic text-slate-700 dark:text-slate-200 mb-6 tracking-tight" style={{ fontFamily: "'Georgia', 'Times New Roman', serif" }}>
                {cat.title}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {cat.modules.map((mod) => (
                  <Link
                    key={mod.name}
                    href={mod.href}
                    className="group flex items-center gap-5 px-5 py-5 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-100/80 dark:border-slate-700/50 shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)] hover:border-slate-200 hover:-translate-y-0.5 transition-all duration-300 ease-out"
                  >
                    <div className={`flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-[14px] bg-gradient-to-br ${mod.color} shadow-[0_4px_12px_rgba(0,0,0,0.12)] group-hover:shadow-[0_6px_20px_rgba(0,0,0,0.18)] group-hover:scale-110 transition-all duration-300`}>
                      <mod.icon className="h-6 w-6 text-white drop-shadow-sm" strokeWidth={1.8} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-[14px] text-slate-800 dark:text-slate-100 group-hover:text-slate-950 dark:group-hover:text-white transition-colors">
                        {mod.name}
                      </h3>
                      <p className="text-[12px] text-slate-400 dark:text-slate-500 mt-0.5 leading-[1.4]">
                        {mod.desc}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
