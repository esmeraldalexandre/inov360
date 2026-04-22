"use client"

import { useState, useEffect, useRef } from "react"
import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { MessageCircle, Send, Phone, Video, MoreVertical, Users, Clock, CheckCircle2, Circle } from "lucide-react"

interface ChatUser { id: string; name: string; initials: string; lastMessage: string; time: string; unread: number; online: boolean; color: string }
interface ChatMessage { id: string; from: "me" | "them"; text: string; time: string }

const users: ChatUser[] = [
  { id: "1", name: "Maria Santos", initials: "MS", lastMessage: "Preciso da aprovação da compra...", time: "10:30", unread: 2, online: true, color: "bg-blue-500" },
  { id: "2", name: "José Ferreira", initials: "JF", lastMessage: "Factura já foi emitida?", time: "09:45", unread: 1, online: true, color: "bg-green-500" },
  { id: "3", name: "Ana Costa", initials: "AC", lastMessage: "Obrigada pela ajuda!", time: "09:12", unread: 0, online: false, color: "bg-purple-500" },
  { id: "4", name: "Pedro Neto", initials: "PN", lastMessage: "Vamos marcar reunião?", time: "Ontem", unread: 0, online: true, color: "bg-orange-500" },
  { id: "5", name: "Cliente Sonangol", initials: "SN", lastMessage: "Quando é o próximo envio?", time: "Ontem", unread: 3, online: false, color: "bg-red-500" },
  { id: "6", name: "Contabilidade", initials: "CT", lastMessage: "Fecho do mês pronto", time: "2 dias", unread: 0, online: true, color: "bg-teal-500" },
]

export default function ChatPage() {
  const [selected, setSelected] = useState<string>("1")
  const [message, setMessage] = useState("")
  const [conversations, setConversations] = useState<Record<string, ChatMessage[]>>({
    "1": [
      { id: "1", from: "them", text: "Bom dia! Como está?", time: "09:30" },
      { id: "2", from: "me", text: "Olá Maria, estou bem obrigado. Em que posso ajudar?", time: "09:32" },
      { id: "3", from: "them", text: "Preciso da aprovação da compra de material de escritório", time: "09:35" },
      { id: "4", from: "them", text: "O fornecedor é o Papelaria Central e o valor é de 450.000 Kz", time: "09:36" },
      { id: "5", from: "me", text: "Pode criar uma requisição interna no módulo de Compras?", time: "10:15" },
      { id: "6", from: "them", text: "Sim, vou fazer agora", time: "10:30" },
    ],
    "2": [
      { id: "1", from: "them", text: "A factura da TAAG já foi emitida?", time: "09:40" },
      { id: "2", from: "me", text: "Sim, foi emitida hoje de manhã. Número FT 2026/00044", time: "09:45" },
    ],
  })
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [selected, conversations])

  const selectedUser = users.find(u => u.id === selected)
  const messages = conversations[selected] || []

  function sendMessage() {
    if (!message.trim()) return
    const now = new Date().toLocaleTimeString("pt-AO", { hour: "2-digit", minute: "2-digit" })
    const newMsg: ChatMessage = { id: Date.now().toString(), from: "me", text: message, time: now }
    setConversations({ ...conversations, [selected]: [...messages, newMsg] })
    setMessage("")

    // Simulate auto-response after 1s
    setTimeout(() => {
      const respostas = ["Ok, obrigado!", "Entendido.", "Vou verificar e volto já.", "Perfeito!", "Claro, sem problema."]
      const resp: ChatMessage = { id: (Date.now()+1).toString(), from: "them", text: respostas[Math.floor(Math.random()*respostas.length)], time: new Date().toLocaleTimeString("pt-AO", { hour: "2-digit", minute: "2-digit" }) }
      setConversations(prev => ({ ...prev, [selected]: [...(prev[selected] || []), resp] }))
    }, 1500)
  }

  return (
    <div className="space-y-4">
      <PageHeader title="Chat ao Vivo" description="Comunicação interna e com visitantes do site" />

      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard title="Conversas" value={String(users.length)} icon={MessageCircle} />
        <StatCard title="Online" value={String(users.filter(u => u.online).length)} icon={Users} description="Utilizadores activos" />
        <StatCard title="Não Lidas" value={String(users.reduce((s, u) => s + u.unread, 0))} icon={Circle} />
        <StatCard title="Tempo Resposta" value="2 min" icon={Clock} description="Média" />
      </div>

      <Card className="overflow-hidden">
        <div className="grid grid-cols-12 h-[600px]">
          {/* Users list */}
          <div className="col-span-4 border-r flex flex-col">
            <div className="p-3 border-b">
              <Input placeholder="Pesquisar conversas..." className="h-9" />
            </div>
            <div className="flex-1 overflow-y-auto">
              {users.map(u => (
                <button key={u.id} onClick={() => setSelected(u.id)} className={"flex items-center gap-3 p-3 w-full hover:bg-muted/50 cursor-pointer text-left border-b " + (selected === u.id ? "bg-primary/5 border-l-2 border-l-primary" : "")}>
                  <div className="relative">
                    <Avatar className="h-10 w-10"><AvatarFallback className={u.color + " text-white text-xs font-semibold"}>{u.initials}</AvatarFallback></Avatar>
                    {u.online && <div className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-green-500 border-2 border-background" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium truncate">{u.name}</p>
                      <span className="text-[10px] text-muted-foreground">{u.time}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-muted-foreground truncate">{u.lastMessage}</p>
                      {u.unread > 0 && <Badge variant="default" className="text-[10px] h-4 min-w-4 px-1">{u.unread}</Badge>}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Chat area */}
          <div className="col-span-8 flex flex-col">
            {selectedUser ? (
              <>
                <div className="flex items-center gap-3 p-3 border-b">
                  <Avatar className="h-9 w-9"><AvatarFallback className={selectedUser.color + " text-white text-xs font-semibold"}>{selectedUser.initials}</AvatarFallback></Avatar>
                  <div className="flex-1">
                    <p className="text-sm font-semibold">{selectedUser.name}</p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      {selectedUser.online ? <><CheckCircle2 className="h-3 w-3 text-green-500" /> Online</> : "Offline"}
                    </p>
                  </div>
                  <Button variant="ghost" size="icon" className="h-8 w-8"><Phone className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8"><Video className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8"><MoreVertical className="h-4 w-4" /></Button>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-muted/20">
                  {messages.map(m => (
                    <div key={m.id} className={"flex " + (m.from === "me" ? "justify-end" : "justify-start")}>
                      <div className={"max-w-[70%] rounded-2xl px-4 py-2 " + (m.from === "me" ? "bg-primary text-primary-foreground rounded-br-sm" : "bg-white border rounded-bl-sm")}>
                        <p className="text-sm">{m.text}</p>
                        <p className={"text-[10px] mt-1 " + (m.from === "me" ? "text-primary-foreground/70" : "text-muted-foreground")}>{m.time}</p>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>

                <div className="p-3 border-t flex items-center gap-2">
                  <Input value={message} onChange={e => setMessage(e.target.value)} onKeyDown={e => e.key === "Enter" && sendMessage()} placeholder="Escreva uma mensagem..." className="flex-1" />
                  <Button onClick={sendMessage}><Send className="h-4 w-4" /></Button>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <MessageCircle className="h-16 w-16 mx-auto mb-3 text-muted-foreground/30" />
                  <p>Seleccione uma conversa</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </Card>
    </div>
  )
}
