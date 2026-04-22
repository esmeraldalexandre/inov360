"use client"

import { useEffect, useState } from "react"
import { PageHeader } from "@/components/shared/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { createClient } from "@/lib/supabase/client"
import { Users, Shield, Crown, UserCog, Eye, Edit } from "lucide-react"

interface UserProfile {
  id: string
  full_name: string
  role: string
  job_title: string | null
  phone: string | null
  is_active: boolean
  email?: string
}

const ROLE_CONFIG: Record<string, { label: string; icon: typeof Crown; color: string; variant: "default" | "secondary" | "success" | "warning" | "destructive" }> = {
  owner: { label: "Proprietário", icon: Crown, color: "text-yellow-600", variant: "warning" },
  admin: { label: "Administrador", icon: Shield, color: "text-blue-600", variant: "default" },
  manager: { label: "Gestor", icon: UserCog, color: "text-green-600", variant: "success" },
  member: { label: "Membro", icon: Users, color: "text-slate-600", variant: "secondary" },
  viewer: { label: "Visualizador", icon: Eye, color: "text-slate-400", variant: "secondary" },
}

const PERMISSIONS = [
  { module: "Vendas e Facturação", owner: true, admin: true, manager: true, member: true, viewer: true },
  { module: "Criar/Editar Facturas", owner: true, admin: true, manager: true, member: true, viewer: false },
  { module: "Eliminar Facturas", owner: true, admin: true, manager: true, member: false, viewer: false },
  { module: "Compras", owner: true, admin: true, manager: true, member: true, viewer: true },
  { module: "Aprovar Compras", owner: true, admin: true, manager: true, member: false, viewer: false },
  { module: "CRM", owner: true, admin: true, manager: true, member: true, viewer: true },
  { module: "Recursos Humanos", owner: true, admin: true, manager: true, member: false, viewer: false },
  { module: "Folha de Pagamento", owner: true, admin: true, manager: false, member: false, viewer: false },
  { module: "Contabilidade", owner: true, admin: true, manager: true, member: false, viewer: false },
  { module: "Relatórios Financeiros", owner: true, admin: true, manager: true, member: false, viewer: false },
  { module: "Gestão de Utilizadores", owner: true, admin: true, manager: false, member: false, viewer: false },
  { module: "Definições da Empresa", owner: true, admin: true, manager: false, member: false, viewer: false },
]

export default function UtilizadoresPage() {
  const [users, setUsers] = useState<UserProfile[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadUsers() {
      const supabase = createClient()
      const { data } = await supabase.from("profiles").select("*").order("role")
      if (data) {
        setUsers(data.map((p) => ({
          ...p,
          full_name: p.full_name || "Sem nome",
        })))
      }
      setLoading(false)
    }
    loadUsers()
  }, [])

  function getInitials(name: string) {
    return name.split(" ").map((n) => n[0]).join("").substring(0, 2).toUpperCase()
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Gestão de Utilizadores" description="Gerencie os utilizadores e permissões da plataforma" />

      {/* Users List */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Utilizadores Registados</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="animate-pulse space-y-3">
              {[1, 2].map((i) => <div key={i} className="h-16 bg-muted rounded" />)}
            </div>
          ) : (
            <div className="space-y-3">
              {users.map((user) => {
                const roleConfig = ROLE_CONFIG[user.role] || ROLE_CONFIG.member
                const RoleIcon = roleConfig.icon
                return (
                  <div key={user.id} className="flex items-center gap-4 p-4 rounded-lg border hover:bg-muted/50 transition-colors">
                    <Avatar className="h-12 w-12">
                      <AvatarFallback className="bg-primary text-primary-foreground font-semibold">
                        {getInitials(user.full_name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold">{user.full_name}</p>
                        <Badge variant={roleConfig.variant} className="text-xs">
                          <RoleIcon className="h-3 w-3 mr-1" /> {roleConfig.label}
                        </Badge>
                        {user.is_active ? (
                          <Badge variant="success" className="text-xs">Activo</Badge>
                        ) : (
                          <Badge variant="outline" className="text-xs">Inactivo</Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {user.job_title || "Sem função definida"} {user.phone ? `| ${user.phone}` : ""}
                      </p>
                    </div>
                    <Button variant="ghost" size="sm">
                      <Edit className="h-4 w-4" /> Editar
                    </Button>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Permissions Matrix */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Matriz de Permissões por Função</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/30">
                  <th className="p-3 text-left font-medium text-muted-foreground">Módulo / Acção</th>
                  <th className="p-3 text-center font-medium text-yellow-600">Proprietário</th>
                  <th className="p-3 text-center font-medium text-blue-600">Admin</th>
                  <th className="p-3 text-center font-medium text-green-600">Gestor</th>
                  <th className="p-3 text-center font-medium text-slate-600">Membro</th>
                  <th className="p-3 text-center font-medium text-slate-400">Visualizador</th>
                </tr>
              </thead>
              <tbody>
                {PERMISSIONS.map((perm) => (
                  <tr key={perm.module} className="border-b last:border-0 hover:bg-muted/30">
                    <td className="p-3 font-medium">{perm.module}</td>
                    {[perm.owner, perm.admin, perm.manager, perm.member, perm.viewer].map((allowed, i) => (
                      <td key={i} className="p-3 text-center">
                        {allowed ? (
                          <span className="text-success font-bold">&#10003;</span>
                        ) : (
                          <span className="text-muted-foreground/30">&#10005;</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
