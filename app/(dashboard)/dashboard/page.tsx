'use client'
import { useEffect, useState } from 'react'
import { DashboardLayout } from '@/components/layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { api } from '@/lib/api-client'
import { Users, MessageSquare, Send, ArrowRight, Radio } from 'lucide-react'
import Link from 'next/link'

interface Stats {
  totalContacts: number
  totalMessages: number
  enabledChannels: number
  recentConversations: number
}

interface Conversation {
  contactId: string
  contactName: string
  lastMessage: {
    content: string
    direction: string
    status: string
  }
  totalMessages: number
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats>({
    totalContacts: 0,
    totalMessages: 0,
    enabledChannels: 0,
    recentConversations: 0,
  })
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      try {
        const [contactsRes, messagesRes, channelsRes, conversationsRes] = await Promise.all([
          api.contacts.list({ limit: '1' }),
          api.messages.list({ limit: '1' }),
          api.channels.list(),
          api.messages.conversations(),
        ])
        setStats({
          totalContacts: contactsRes.data?.pagination?.total || 0,
          totalMessages: messagesRes.data?.pagination?.total || 0,
          enabledChannels: channelsRes.data?.enabledCount || 0,
          recentConversations: conversationsRes.data?.conversations?.length || 0,
        })
        setConversations((conversationsRes.data?.conversations || []).slice(0, 5))
      } catch (error) {
        console.error('Failed to load data:', error)
      } finally {
        setIsLoading(false)
      }
    }
    loadData()
  }, [])

  const statCards = [
    {
      title: '// ENVIADOS',
      value: stats.totalMessages,
      description: 'MENSAJES TOTALES',
      accentColor: 'border-t-cyan/50',
      glowColor: 'shadow-[0_0_20px_#00f5ff15]',
      numColor: 'text-cyan',
    },
    {
      title: '// CONTACTOS',
      value: stats.totalContacts,
      description: 'SUJETOS REGISTRADOS',
      accentColor: 'border-t-purple/50',
      glowColor: 'shadow-[0_0_20px_#7b2fff15]',
      numColor: 'text-[#bb8fff]',
    },
    {
      title: '// ENTREGA',
      value: stats.enabledChannels,
      description: 'CANALES ACTIVOS',
      accentColor: 'border-t-green/50',
      glowColor: 'shadow-[0_0_20px_#00ff9f15]',
      numColor: 'text-[#00ff9f]',
    },
    {
      title: '// PENDIENTES',
      value: stats.recentConversations,
      description: 'HILOS ACTIVOS',
      accentColor: 'border-t-amber/50',
      glowColor: 'shadow-[0_0_20px_#ffb70015]',
      numColor: 'text-amber',
    },
  ]

  return (
    <DashboardLayout title="PANEL DE CONTROL">
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-['Share_Tech_Mono'] text-[11px] text-[#4a4a7a] tracking-[2px]">
              // ESTADO DEL SISTEMA
            </h2>
            <p className="text-t-secondary text-sm mt-1">
              Resumen de tu plataforma de mensajería
            </p>
          </div>
          <Link href="/dashboard/send">
            <button className="bg-transparent border border-cyan text-cyan font-['Orbitron'] text-[10px] uppercase tracking-[2px] clip-cyber px-5 py-2.5 hover:shadow-[0_0_20px_#00f5ff33] hover:translate-y-[-1px] active:scale-[0.97] transition-all duration-150 flex items-center gap-2">
              <Send className="h-4 w-4" />
              NUEVO MENSAJE
            </button>
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {statCards.map((stat) => (
            <Card
              key={stat.title}
              className={`cyber-card border-t-2 ${stat.accentColor} ${stat.glowColor}`}
            >
              <CardHeader className="pb-1 relative">
                <CardTitle className="font-['Share_Tech_Mono'] text-xs text-[#5a5a8a] tracking-[1.5px] uppercase">
                  {stat.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="relative">
                {isLoading ? (
                  <div className="h-8 w-20 bg-[#12122a] animate-pulse" />
                ) : (
                  <div className={`font-['Orbitron'] font-bold text-3xl ${stat.numColor}`}>{stat.value}</div>
                )}
                <p className="font-['Share_Tech_Mono'] text-[10px] text-[#5a5a8a] tracking-[1px] mt-1">
                  {stat.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2 border-t-2 border-t-purple/50">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="font-['Share_Tech_Mono'] text-sm text-t-bright">CONVERSACIONES RECIENTES</CardTitle>
                <CardDescription>Últimas transmisiones</CardDescription>
              </div>
              <Link
                href="/dashboard/messages"
                className="text-xs font-['Share_Tech_Mono'] text-cyan hover:text-cyan/80 flex items-center gap-1 tracking-[1px]"
              >
                VER TODO <ArrowRight className="h-3 w-3" />
              </Link>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-14 bg-[#12122a] animate-pulse" />
                  ))}
                </div>
              ) : conversations.length === 0 ? (
                <div className="text-center py-8">
                  <MessageSquare className="h-10 w-10 mx-auto text-[#2a2a5a] mb-3" />
                  <p className="text-t-secondary text-sm">No hay conversaciones aún</p>
                  <Link
                    href="/dashboard/send"
                    className="text-xs font-['Share_Tech_Mono'] text-cyan hover:text-cyan/80 mt-2 inline-block tracking-[1px]"
                  >
                    ENVIAR PRIMER MENSAJE ▶
                  </Link>
                </div>
              ) : (
                <div className="space-y-2">
                  {conversations.map((conv) => (
                    <div
                      key={conv.contactId}
                      className="flex items-center gap-4 p-3 border border-[#1a1a38]/50 hover:bg-[#12122a] transition-colors cursor-pointer"
                    >
                      <div className="w-10 h-10 flex items-center justify-center border border-[#7b2fff40] text-[#bb8fff] font-['Share_Tech_Mono'] text-sm">
                        {conv.contactName.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-['Share_Tech_Mono'] text-xs text-t-bright">{conv.contactName}</p>
                          <p className="text-xs text-t-secondary truncate">{conv.lastMessage.content}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-t-2 border-t-cyan/50">
            <CardHeader>
              <CardTitle className="font-['Share_Tech_Mono'] text-sm text-t-bright">ACCIONES RÁPIDAS</CardTitle>
              <CardDescription>Tareas comunes</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link
                href="/dashboard/contacts"
                className="flex items-center gap-3 p-3 border border-[#1a1a38]/50 hover:bg-[#12122a] transition-colors group"
              >
                <div className="w-[36px] h-[36px] flex items-center justify-center border border-[#7b2fff40] bg-[#7b2fff0a]">
                  <Users className="h-4 w-4 text-[#bb8fff]" />
                </div>
                <div>
                  <p className="font-['Share_Tech_Mono'] text-xs text-t-bright">GESTIONAR CONTACTOS</p>
                  <p className="text-[10px] text-t-secondary">Añadir o editar contactos</p>
                </div>
              </Link>
              <Link
                href="/dashboard/send"
                className="flex items-center gap-3 p-3 border border-[#1a1a38]/50 hover:bg-[#12122a] transition-colors group"
              >
                <div className="w-[36px] h-[36px] flex items-center justify-center border border-[#00f5ff40] bg-[#00f5ff0a]">
                  <Send className="h-4 w-4 text-cyan" />
                </div>
                <div>
                  <p className="font-['Share_Tech_Mono'] text-xs text-t-bright">ENVIAR MENSAJES</p>
                  <p className="text-[10px] text-t-secondary">Redactar un nuevo mensaje</p>
                </div>
              </Link>
              <Link
                href="/dashboard/channels"
                className="flex items-center gap-3 p-3 border border-[#1a1a38]/50 hover:bg-[#12122a] transition-colors group"
              >
                <div className="w-[36px] h-[36px] flex items-center justify-center border border-[#00ff9f40] bg-[#00ff9f0a]">
                  <Radio className="h-4 w-4 text-[#00ff9f]" />
                </div>
                <div>
                  <p className="font-['Share_Tech_Mono'] text-xs text-t-bright">CONFIGURAR CANALES</p>
                  <p className="text-[10px] text-t-secondary">Gestionar canales de mensajería</p>
                </div>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}
