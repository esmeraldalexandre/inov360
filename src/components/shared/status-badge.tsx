import { Badge } from "@/components/ui/badge"

const STATUS_MAP: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" | "success" | "warning" }> = {
  // Facturas
  draft: { label: "Rascunho", variant: "secondary" },
  sent: { label: "Enviada", variant: "default" },
  paid: { label: "Paga", variant: "success" },
  partially_paid: { label: "Parcialmente Paga", variant: "warning" },
  overdue: { label: "Vencida", variant: "destructive" },
  cancelled: { label: "Cancelada", variant: "outline" },
  // Orçamentos
  accepted: { label: "Aceite", variant: "success" },
  rejected: { label: "Rejeitado", variant: "destructive" },
  expired: { label: "Expirado", variant: "outline" },
  converted: { label: "Convertido", variant: "success" },
  // Leads
  new: { label: "Novo", variant: "default" },
  contacted: { label: "Contactado", variant: "warning" },
  qualified: { label: "Qualificado", variant: "success" },
  lost: { label: "Perdido", variant: "destructive" },
  // RH
  active: { label: "Activo", variant: "success" },
  on_leave: { label: "De Férias", variant: "warning" },
  suspended: { label: "Suspenso", variant: "destructive" },
  terminated: { label: "Terminado", variant: "outline" },
  pending: { label: "Pendente", variant: "warning" },
  approved: { label: "Aprovado", variant: "success" },
  // Contabilidade
  posted: { label: "Publicado", variant: "success" },
  open: { label: "Aberto", variant: "default" },
  closed: { label: "Fechado", variant: "outline" },
  // Encomendas
  confirmed: { label: "Confirmada", variant: "default" },
  processing: { label: "Em Processamento", variant: "warning" },
  shipped: { label: "Enviada", variant: "default" },
  delivered: { label: "Entregue", variant: "success" },
  // Folha pagamento
  calculated: { label: "Calculada", variant: "warning" },
}

interface StatusBadgeProps {
  status: string
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = STATUS_MAP[status] || { label: status, variant: "outline" as const }
  return <Badge variant={config.variant}>{config.label}</Badge>
}
