'use client'

import { useEffect, useState, useCallback } from 'react'
import { DashboardLayout } from '@/components/layout'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import { Checkbox } from '@/components/ui/checkbox'
import { api } from '@/lib/api-client'
import { Send as SendIcon, Mail, MessageSquare, Phone, Check, X, Loader2, ChevronsUpDown, Users } from 'lucide-react'
import { toast } from 'sonner'

interface Contact {
  id: string
  name: string
  email: string | null
  phone: string | null
  telegram: string | null
  availableChannels: string[]
}

interface Channel {
  id: string
  name: string
  label: string
  enabled: boolean
  isConfigured: boolean
}

interface SendResultEntry {
  success: boolean
  message: {
    id: string
    content: string
    status: string
    channelName: string
    contactName: string
    errorMsg: string | null
  }
  error?: string
}

interface BulkSendResult {
  results: SendResultEntry[]
  totalSent: number
  totalFailed: number
}

export default function SendMessagePage() {
  const [contacts, setContacts] = useState<Contact[]>([])
  const [channels, setChannels] = useState<Channel[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSending, setIsSending] = useState(false)
  const [selectedContactIds, setSelectedContactIds] = useState<Set<string>>(new Set())
  const [channelByContact, setChannelByContact] = useState<Record<string, string>>({})
  const [messageContent, setMessageContent] = useState('')
  const [sendResult, setSendResult] = useState<BulkSendResult | null>(null)
  const [showResultDialog, setShowResultDialog] = useState(false)
  const [contactPopoverOpen, setContactPopoverOpen] = useState(false)

  const loadData = useCallback(async () => {
    setIsLoading(true)
    try {
      const [contactsRes, channelsRes] = await Promise.all([
        api.contacts.list({ limit: '100' }),
        api.channels.list(),
      ])

      if (contactsRes.data) {
        setContacts(contactsRes.data.data || [])
      }
      if (channelsRes.data) {
        setChannels(channelsRes.data.channels || [])
      }
    } catch (error) {
      console.error('Failed to load data:', error)
    }
    setIsLoading(false)
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const selectedContacts = contacts.filter((c) => selectedContactIds.has(c.id))

  const getAvailableChannelsForContact = (contact: Contact) => {
    return channels.filter((ch) =>
      contact.availableChannels.includes(ch.name) && ch.enabled && ch.isConfigured
    )
  }

  const toggleContact = (contactId: string) => {
    setSelectedContactIds((prev) => {
      const next = new Set(prev)
      if (next.has(contactId)) {
        next.delete(contactId)
        setChannelByContact((ch) => {
          const updated = { ...ch }
          delete updated[contactId]
          return updated
        })
      } else {
        next.add(contactId)
        const contact = contacts.find((c) => c.id === contactId)
        if (contact) {
          const available = getAvailableChannelsForContact(contact)
          if (available.length > 0) {
            setChannelByContact((ch) => ({ ...ch, [contactId]: available[0].id }))
          }
        }
      }
      return next
    })
  }

  const setContactChannel = (contactId: string, channelId: string) => {
    setChannelByContact((prev) => ({ ...prev, [contactId]: channelId }))
  }

  const removeContact = (contactId: string) => {
    toggleContact(contactId)
  }

  const handleSend = async () => {
    if (selectedContactIds.size === 0 || !messageContent.trim()) {
      toast.error('Selecciona al menos un contacto y escribe un mensaje')
      return
    }

    const recipients = selectedContacts.map((c) => ({
      contactId: c.id,
      channelId: channelByContact[c.id],
    }))

    if (recipients.some((r) => !r.channelId)) {
      toast.error('Selecciona un canal para cada contacto')
      return
    }

    setIsSending(true)
    try {
      const result = await api.messages.bulkSend({
        content: messageContent,
        recipients,
      })
      setSendResult(result.data || null)
      setShowResultDialog(true)
    } catch (error) {
      toast.error('Error al enviar los mensajes')
    }
    setIsSending(false)
  }

  const resetForm = () => {
    setSelectedContactIds(new Set())
    setChannelByContact({})
    setMessageContent('')
    setSendResult(null)
  }

  const getChannelIcon = (channelName: string) => {
    switch (channelName) {
      case 'email':
        return <Mail className="h-5 w-5" />
      case 'telegram':
        return <MessageSquare className="h-5 w-5" />
      case 'sms':
        return <Phone className="h-5 w-5" />
      default:
        return <SendIcon className="h-5 w-5" />
    }
  }

  const handleSelectAll = () => {
    const allIds = new Set(contacts.map((c) => c.id))
    setSelectedContactIds(allIds)
    for (const contact of contacts) {
      const available = getAvailableChannelsForContact(contact)
      if (available.length > 0 && !channelByContact[contact.id]) {
        setChannelByContact((prev) => ({ ...prev, [contact.id]: available[0].id }))
      }
    }
  }

  const handleDeselectAll = () => {
    setSelectedContactIds(new Set())
    setChannelByContact({})
  }

  return (
    <DashboardLayout title="TRANSMITIR MENSAJE">
      <div className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="border-t-2 border-t-purple/50">
            <CardHeader>
              <CardTitle className="font-['Share_Tech_Mono'] text-sm">// REDACTAR MENSAJE</CardTitle>
              <CardDescription>Selecciona los contactos y el canal para cada uno</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>// CONTACTOS</Label>
                <Popover open={contactPopoverOpen} onOpenChange={setContactPopoverOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="cyber-outline"
                      role="combobox"
                      aria-expanded={contactPopoverOpen}
                      className="w-full justify-between h-auto min-h-12"
                    >
                      <div className="flex flex-wrap gap-1.5 items-center">
                        {selectedContactIds.size === 0 ? (
                          <span className="text-t-muted">Seleccionar contactos...</span>
                        ) : (
                          <>
                            <Users className="h-4 w-4 text-t-muted mr-1" />
                            <span className="text-t-bright font-medium">{selectedContactIds.size} seleccionados</span>
                          </>
                        )}
                      </div>
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 text-t-muted" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-full p-0 border-[#1a1a38] bg-[#0a0a18]" align="start">
                    <Command className="bg-[#0a0a18]">
                      <CommandInput placeholder="Buscar contactos..." className="border-0 focus:ring-0 text-t-primary" />
                      <div className="flex items-center gap-2 px-3 py-2 border-b border-[#1a1a38]">
                        <Button variant="ghost" size="sm" className="text-xs h-7 px-2 text-cyan" onClick={handleSelectAll}>
                          Seleccionar todos
                        </Button>
                        <Button variant="ghost" size="sm" className="text-xs h-7 px-2 text-t-secondary" onClick={handleDeselectAll}>
                          Deseleccionar todos
                        </Button>
                      </div>
                      <CommandList>
                        <CommandEmpty className="text-t-muted py-4 text-center">No se encontraron contactos.</CommandEmpty>
                        <CommandGroup>
                          {contacts.map((contact) => {
                            const available = getAvailableChannelsForContact(contact)
                            const isSelected = selectedContactIds.has(contact.id)
                            return (
                              <CommandItem
                                key={contact.id}
                                value={contact.name}
                                onSelect={() => toggleContact(contact.id)}
                                className={`cursor-pointer text-t-primary hover:bg-[#12122a] aria-selected:bg-[#12122a] ${isSelected ? 'bg-[#ff2fa008]' : ''}`}
                                disabled={available.length === 0}
                              >
                                <Checkbox
                                  checked={isSelected}
                                  className={`mr-3 ${isSelected ? 'border-[#ff2fa0] bg-[#ff2fa0]/20 data-[state=checked]:bg-[#ff2fa0]/20 data-[state=checked]:border-[#ff2fa0]' : ''}`}
                                />
                                <div className="flex-1 min-w-0">
                                  <p className={`text-xs font-['Share_Tech_Mono'] ${isSelected ? 'text-[#ff2fa0]' : 'text-t-bright'}`}>{contact.name}</p>
                                  <p className="text-xs text-t-muted truncate">
                                    {available.map((ch) => ch.label).join(', ') || 'Sin canales disponibles'}
                                  </p>
                                </div>
                                {isSelected && (
                                  <Check className="h-4 w-4 text-[#ff2fa0] ml-2 shrink-0" />
                                )}
                              </CommandItem>
                            )
                          })}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
                {selectedContactIds.size > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {selectedContacts.map((contact) => (
                      <Badge
                        key={contact.id}
                        variant="cyber-info"
                        className="gap-1 pl-2 pr-1.5 py-1"
                      >
                        {contact.name}
                        <button onClick={() => removeContact(contact.id)} className="ml-1 hover:text-magenta transition-colors">
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              {selectedContacts.length > 0 && (
                <div className="space-y-3">
                  <Label>// CANAL POR CONTACTO</Label>
                  <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                    {selectedContacts.map((contact) => {
                      const available = getAvailableChannelsForContact(contact)
                      const selectedChannelId = channelByContact[contact.id]
                      return (
                        <Card key={contact.id} className="p-3 border border-[#1a1a38]/50 bg-[#06060f]">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 flex items-center justify-center border border-[#7b2fff40] text-[#bb8fff] font-['Share_Tech_Mono'] text-xs">
                              {contact.name.charAt(0).toUpperCase()}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-['Share_Tech_Mono'] text-xs text-t-bright">{contact.name}</p>
                              <div className="flex items-center gap-2 text-xs text-t-muted">
                                {contact.email && <span>{contact.email}</span>}
                                {contact.phone && <span>{contact.phone}</span>}
                                {contact.telegram && <span>{contact.telegram}</span>}
                              </div>
                            </div>
                            <Select
                              value={selectedChannelId || ''}
                              onValueChange={(val) => setContactChannel(contact.id, val)}
                            >
                              <SelectTrigger className="w-[140px] h-9">
                                <SelectValue placeholder="Canal" />
                              </SelectTrigger>
                              <SelectContent>
                                {available.map((channel) => (
                                  <SelectItem key={channel.id} value={channel.id}>
                                    <div className="flex items-center gap-2">
                                      {getChannelIcon(channel.name)}
                                      <span>{channel.label}</span>
                                    </div>
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </Card>
                      )
                    })}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label>// MENSAJE</Label>
                <Textarea
                  placeholder="Escribe tu mensaje aquí..."
                  value={messageContent}
                  onChange={(e) => setMessageContent(e.target.value)}
                  className="min-h-[120px]"
                />
                <p className="font-['Share_Tech_Mono'] text-xs text-t-muted">{messageContent.length} caracteres</p>
              </div>

              <div className="separator-cyber" />

              <Button
                variant="cyber-primary"
                className="w-full h-12"
                size="lg"
                onClick={handleSend}
                disabled={isSending || selectedContactIds.size === 0}
              >
                {isSending ? (
                  <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> TRANSMITIENDO...</>
                ) : (
                  <><SendIcon className="h-4 w-4 mr-2" /> TRANSMITIR {selectedContactIds.size > 0 && `A ${selectedContactIds.size} SUJETO${selectedContactIds.size > 1 ? 'S' : ''}`}</>
                )}
              </Button>
            </CardContent>
          </Card>

          <Card className="border-t-2 border-t-cyan/50">
            <CardHeader>
              <CardTitle className="font-['Share_Tech_Mono'] text-sm">// VISTA PREVIA</CardTitle>
              <CardDescription>Resumen de los destinatarios y el mensaje</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-cyan" />
                </div>
              ) : selectedContacts.length === 0 ? (
                <div className="text-center py-8">
                  <MessageSquare className="h-10 w-10 mx-auto text-[#2a2a5a] mb-4" />
                  <p className="text-t-secondary">Selecciona contactos para ver la vista previa</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <p className="font-['Share_Tech_Mono'] text-xs text-t-bright">
                      DESTINATARIOS ({selectedContacts.length})
                    </p>
                    {selectedContacts.map((contact) => {
                      const channel = channels.find((ch) => ch.id === channelByContact[contact.id])
                      return (
                        <div key={contact.id} className="flex items-center gap-3 p-2 border border-[#1a1a38]/50 bg-[#06060f]">
                          <div className="w-8 h-8 flex items-center justify-center border border-[#7b2fff40] text-[#bb8fff] font-['Share_Tech_Mono'] text-xs">
                            {contact.name.charAt(0).toUpperCase()}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-['Share_Tech_Mono'] text-xs text-t-bright">{contact.name}</p>
                          </div>
                          {channel && (
                            <Badge variant="cyber-info" className="gap-1">
                              {getChannelIcon(channel.name)}
                              {channel.label}
                            </Badge>
                          )}
                        </div>
                      )
                    })}
                  </div>

                  {messageContent && (
                    <div className="space-y-2">
                      <p className="font-['Share_Tech_Mono'] text-xs text-t-bright">MENSAJE</p>
                      <div className="p-3 border border-[#1a1a38]/50 bg-[#06060f]">
                        <p className="text-t-primary text-xs whitespace-pre-wrap">{messageContent}</p>
                      </div>
                    </div>
                  )}

                  {selectedContacts.length > 0 && messageContent && (
                    <div className="flex items-center justify-center">
                      <Badge variant="cyber-success" className="px-4 py-2">
                        LISTO PARA TRANSMITIR A {selectedContacts.length} SUJETO{selectedContacts.length > 1 ? 'S' : ''}
                      </Badge>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={showResultDialog} onOpenChange={setShowResultDialog}>
        <DialogContent className="max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className={sendResult && sendResult.totalFailed === 0 ? 'text-green' : 'text-amber'}>
              {sendResult && sendResult.totalFailed === 0 ? '// TRANSMISIÓN EXITOSA' : '// TRANSMISIÓN COMPLETADA'}
            </DialogTitle>
            <DialogDescription>
              {sendResult
                ? `${sendResult.totalSent} enviado${sendResult.totalSent !== 1 ? 's' : ''}${sendResult.totalFailed > 0 ? `, ${sendResult.totalFailed} fallido${sendResult.totalFailed !== 1 ? 's' : ''}` : ''}`
                : ''}
            </DialogDescription>
          </DialogHeader>
          {sendResult && (
            <div className="space-y-3">
              {sendResult.results.map((entry, index) => (
                <div
                  key={index}
                  className={`p-3 border ${
                    entry.success
                      ? 'border-[#00ff9f44] bg-[#00ff9f0d]'
                      : 'border-[#ff2fa044] bg-[#ff2fa00d]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-['Share_Tech_Mono'] text-xs text-t-bright">{entry.message.contactName}</span>
                    <Badge className={entry.success ? 'text-[#00ff9f] border-[#00ff9f44] bg-[#00ff9f0d]' : 'text-magenta border-[#ff2fa044] bg-[#ff2fa00d]'}>
                      {entry.success ? (
                        <><Check className="h-3 w-3 mr-1" /> ENVIADO</>
                      ) : (
                        <><X className="h-3 w-3 mr-1" /> FALLIDO</>
                      )}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-t-muted">
                    <span>Canal: {entry.message.channelName}</span>
                  </div>
                  {entry.message.errorMsg && (
                    <p className="text-[10px] text-magenta mt-1">{entry.message.errorMsg}</p>
                  )}
                </div>
              ))}
            </div>
          )}
          <DialogFooter>
            <Button variant="cyber-primary" onClick={() => { setShowResultDialog(false); resetForm() }}>
              {sendResult && sendResult.totalFailed === 0 ? 'ENVIAR OTRO' : 'INTENTAR DE NUEVO'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  )
}
