'use client'

import { useEffect, useState, useCallback } from 'react'
import { DashboardLayout } from '@/components/layout'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { api } from '@/lib/api-client'
import { Search, Mail, MessageSquare, Phone, ArrowDownLeft, ArrowUpRight, Loader2 } from 'lucide-react'
import { format } from 'date-fns'

interface Message {
  id: string
  content: string
  direction: 'inbound' | 'outbound'
  status: string
  channelId: string
  channelName: string
  contactId: string
  contactName: string
  errorMsg: string | null
  sentAt: string | null
  createdAt: string
}

interface Conversation {
  contactId: string
  contactName: string
  lastMessage: {
    content: string
    direction: string
    status: string
    sentAt: string | null
    createdAt: string
  }
  unreadCount: number
  totalMessages: number
}

export default function MessagesPage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [activeTab, setActiveTab] = useState<'all' | 'conversations'>('conversations')
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null)

  const loadMessages = useCallback(async () => {
    setIsLoading(true)
    try {
      const [messagesRes, conversationsRes] = await Promise.all([
        api.messages.list({ limit: '50' }),
        api.messages.conversations(),
      ])

      if (messagesRes.data) {
        setMessages(messagesRes.data.data || [])
      }
      if (conversationsRes.data) {
        setConversations(conversationsRes.data.conversations || [])
      }
    } catch (error) {
      console.error('Failed to load messages:', error)
    }
    setIsLoading(false)
  }, [search])

  useEffect(() => {
    loadMessages()
  }, [loadMessages])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'sent':
        return 'text-[#00ff9f] border-[#00ff9f44] bg-[#00ff9f0d]'
      case 'delivered':
        return 'text-cyan border-cyan/40 bg-cyan/10'
      case 'failed':
        return 'text-magenta border-[#ff2fa044] bg-[#ff2fa00d]'
      case 'pending':
      case 'sending':
        return 'text-amber border-amber/40 bg-amber/10 animate-pulse-glow'
      default:
        return 'text-t-secondary border-b-subtle bg-transparent'
    }
  }

  const getChannelIcon = (channelName: string) => {
    const iconClass = 'h-4 w-4'
    switch (channelName?.toLowerCase()) {
      case 'email':
        return <Mail className={iconClass} />
      case 'telegram':
        return <MessageSquare className={iconClass} />
      case 'sms':
        return <Phone className={iconClass} />
      default:
        return <MessageSquare className={iconClass} />
    }
  }

  return (
    <DashboardLayout title="REGISTRO DE TRANSMISIONES">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4a4a7a]" />
              <Input
                placeholder="Buscar mensajes..."
                className="pl-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              variant={activeTab === 'conversations' ? 'cyber-secondary' : 'cyber-outline'}
              size="sm"
              onClick={() => setActiveTab('conversations')}
            >
              CONVERSACIONES
            </Button>
            <Button
              variant={activeTab === 'all' ? 'cyber-secondary' : 'cyber-outline'}
              size="sm"
              onClick={() => setActiveTab('all')}
            >
              TODOS LOS MENSAJES
            </Button>
          </div>
        </div>

        {activeTab === 'conversations' ? (
          <div className="grid gap-4">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-cyan" />
              </div>
            ) : conversations.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <MessageSquare className="h-10 w-10 text-[#2a2a5a] mb-4" />
                  <p className="text-t-secondary">No hay conversaciones aún</p>
                  <p className="text-xs text-t-muted">Envía un mensaje para iniciar una conversación</p>
                </CardContent>
              </Card>
            ) : (
              conversations.map((conv) => (
                <Card key={conv.contactId} className="cyber-card border-t-2 border-t-purple/50 hover:shadow-lg transition-shadow cursor-pointer">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 flex items-center justify-center border border-[#7b2fff40] bg-gradient-to-br from-[#7b2fff12] to-[#00f5ff08] text-[#bb8fff] font-['Share_Tech_Mono'] text-sm">
                          {conv.contactName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h3 className="font-['Share_Tech_Mono'] text-sm text-t-bright">{conv.contactName}</h3>
                          <p className="text-xs text-t-secondary line-clamp-1">
                            {conv.lastMessage.content}
                          </p>
                        </div>
                </div>
                        <div className="text-right space-y-1">
                          <div className="flex items-center gap-2">
                            {conv.lastMessage.direction === 'inbound' ? (
                              <ArrowDownLeft className="h-4 w-4 text-[#00ff9f]" />
                            ) : (
                              <ArrowUpRight className="h-4 w-4 text-cyan" />
                            )}
                            <span className="text-xs text-t-muted font-['Share_Tech_Mono']">
                            {format(new Date(conv.lastMessage.sentAt || conv.lastMessage.createdAt), 'MMM d, h:mm a')}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 justify-end">
                          {conv.unreadCount > 0 && (
                            <Badge variant="cyber-info" className="text-[8px]">
                              {conv.unreadCount} NUEVO
                            </Badge>
                          )}
                            <Badge variant="outline" className="text-[10px]">
                              {conv.totalMessages} MSGS
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        ) : (
          <Card className="cyber-card border-t-2 border-t-purple/50">
            <CardHeader>
              <CardTitle className="font-['Share_Tech_Mono'] text-sm">// TODAS LAS TRANSMISIONES</CardTitle>
              <CardDescription>Ver todos los mensajes enviados y recibidos</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-cyan" />
                </div>
              ) : messages.length === 0 ? (
                <div className="text-center py-8 text-t-secondary">
                  No se encontraron mensajes.
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">Tipo</TableHead>
                      <TableHead>Contacto</TableHead>
                      <TableHead>Mensaje</TableHead>
                      <TableHead>Canal</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead>Fecha</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {messages.map((message) => (
                      <TableRow
                        key={message.id}
                        className="cursor-pointer"
                        onClick={() => setSelectedMessage(message)}
                      >
                        <TableCell>
                          {message.direction === 'inbound' ? (
                            <ArrowDownLeft className="h-5 w-5 text-[#00ff9f]" />
                          ) : (
                            <ArrowUpRight className="h-5 w-5 text-cyan" />
                          )}
                        </TableCell>
                        <TableCell className="font-['Share_Tech_Mono'] text-xs text-t-bright">{message.contactName}</TableCell>
                        <TableCell className="max-w-xs truncate text-t-secondary">{message.content}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2 text-t-secondary text-xs">
                            {getChannelIcon(message.channelName)}
                            <span>{message.channelName}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={`${getStatusColor(message.status)} text-[8px]`}>
                            {message.status.toUpperCase()}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-t-muted font-['Share_Tech_Mono']">
                          {format(new Date(message.createdAt), 'MMM d, h:mm a')}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      <Dialog open={!!selectedMessage} onOpenChange={() => setSelectedMessage(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>// DETALLES DE TRANSMISIÓN</DialogTitle>
          </DialogHeader>
          {selectedMessage && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-t-muted font-['Share_Tech_Mono'] text-[10px]">Contacto:</span>
                  <p className="font-['Share_Tech_Mono'] text-t-bright">{selectedMessage.contactName}</p>
                </div>
                <div>
                  <span className="text-t-muted font-['Share_Tech_Mono'] text-[10px]">Canal:</span>
                  <div className="flex items-center gap-2">
                    {getChannelIcon(selectedMessage.channelName)}
                    <p className="font-['Share_Tech_Mono'] text-t-bright">{selectedMessage.channelName}</p>
                  </div>
                </div>
                <div>
                  <span className="text-t-muted font-['Share_Tech_Mono'] text-[10px]">Dirección:</span>
                  <p className="font-['Share_Tech_Mono'] text-t-bright capitalize">{selectedMessage.direction}</p>
                </div>
                <div>
                  <span className="text-t-muted font-['Share_Tech_Mono'] text-[10px]">Estado:</span>
                  <Badge className={`${getStatusColor(selectedMessage.status)} text-[8px]`}>
                    {selectedMessage.status.toUpperCase()}
                  </Badge>
                </div>
                <div className="col-span-2">
                  <span className="text-t-muted font-['Share_Tech_Mono'] text-[10px]">Enviado:</span>
                  <p className="font-['Share_Tech_Mono'] text-t-bright">
                    {selectedMessage.sentAt
                      ? format(new Date(selectedMessage.sentAt), 'PPpp')
                      : 'Pendiente'}
                  </p>
                </div>
              </div>
              <div className="pt-4 border-t border-[#1a1a38]">
                <span className="text-t-muted font-['Share_Tech_Mono'] text-[10px]">Mensaje:</span>
                <p className="mt-1 p-3 border border-[#1a1a38]/50 bg-[#06060f] text-t-primary text-xs">{selectedMessage.content}</p>
              </div>
              {selectedMessage.errorMsg && (
                <div className="pt-4 border-t border-[#ff2fa044] text-magenta">
                  <span className="font-['Share_Tech_Mono'] text-[10px]">Error:</span>
                  <p className="text-xs">{selectedMessage.errorMsg}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  )
}
