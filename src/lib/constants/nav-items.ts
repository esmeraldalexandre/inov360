import {
  LayoutDashboard,
  FileText,
  Receipt,
  ShoppingCart,
  Users,
  Package,
  Target,
  UserPlus,
  Handshake,
  Phone,
  CalendarCheck,
  UserCog,
  Building2,
  CalendarDays,
  Wallet,
  BookOpen,
  FileSpreadsheet,
  BarChart3,
  Calculator,
  Settings,
  Landmark,
  CreditCard,
  PackageOpen,
  Truck,
  ClipboardList,
  Warehouse,
  Wrench,
  type LucideIcon,
} from "lucide-react"

export interface NavItem {
  title: string
  href: string
  icon: LucideIcon
}

export interface NavGroup {
  label: string
  items: NavItem[]
}

export const NAV_ITEMS: NavGroup[] = [
  {
    label: "",
    items: [
      { title: "Painel", href: "/painel", icon: LayoutDashboard },
    ],
  },
  {
    label: "Vendas",
    items: [
      { title: "Facturas", href: "/facturacao/facturas", icon: FileText },
      { title: "Orçamentos", href: "/facturacao/orcamentos", icon: Receipt },
      { title: "Encomendas", href: "/facturacao/encomendas", icon: ShoppingCart },
      { title: "Clientes", href: "/facturacao/clientes", icon: Users },
      { title: "Pagamentos", href: "/facturacao/pagamentos", icon: CreditCard },
      { title: "Contas Bancárias", href: "/facturacao/contas-bancarias", icon: Landmark },
    ],
  },
  {
    label: "Compras",
    items: [
      { title: "Facturas Compra", href: "/compras", icon: ClipboardList },
      { title: "Fornecedores", href: "/compras/fornecedores", icon: Truck },
      { title: "Requisições", href: "/compras/requisicoes", icon: ClipboardList },
    ],
  },
  {
    label: "Inventário",
    items: [
      { title: "Artigos", href: "/inventario/artigos", icon: Package },
      { title: "Stock", href: "/inventario/stock", icon: Warehouse },
      { title: "Movimentos", href: "/inventario/movimentos", icon: FileSpreadsheet },
    ],
  },
  {
    label: "CRM",
    items: [
      { title: "Pipeline", href: "/crm", icon: Target },
      { title: "Leads", href: "/crm/leads", icon: UserPlus },
      { title: "Oportunidades", href: "/crm/oportunidades", icon: Handshake },
      { title: "Contactos", href: "/crm/contactos", icon: Phone },
      { title: "Actividades", href: "/crm/actividades", icon: CalendarCheck },
    ],
  },
  {
    label: "Recursos Humanos",
    items: [
      { title: "Funcionários", href: "/rh/funcionarios", icon: UserCog },
      { title: "Departamentos", href: "/rh/departamentos", icon: Building2 },
      { title: "Férias", href: "/rh/ferias", icon: CalendarDays },
      { title: "Folha Pagamento", href: "/rh/folha-pagamento", icon: Wallet },
      { title: "Mapas IRT/INSS", href: "/rh/mapas-fiscais", icon: ClipboardList },
      { title: "Actividades", href: "/rh/actividades", icon: CalendarCheck },
    ],
  },
  {
    label: "Contabilidade",
    items: [
      { title: "Plano de Contas", href: "/contabilidade/plano-contas", icon: BookOpen },
      { title: "Lançamentos", href: "/contabilidade/lancamentos", icon: FileSpreadsheet },
      { title: "Relatórios", href: "/contabilidade/relatorios", icon: BarChart3 },
      { title: "Impostos", href: "/contabilidade/impostos", icon: Calculator },
      { title: "Imobilizados", href: "/contabilidade/imobilizados", icon: PackageOpen },
    ],
  },
  {
    label: "",
    items: [
      { title: "Config. Facturas", href: "/definicoes/facturacao", icon: Wrench },
      { title: "Definições", href: "/definicoes", icon: Settings },
    ],
  },
]
