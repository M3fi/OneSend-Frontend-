'use client'

import { useEffect, useState } from 'react'
import { DashboardLayout } from '@/components/layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { api } from '@/lib/api-client'
import { Mail, MessageSquare, Phone, Check, X, Settings, Loader2, Globe } from 'lucide-react'

interface Channel {
  id: string
  name: string
  label: string
  description: string | null
  enabled: boolean
  isConfigured: boolean
  requiredConfig: string[]
}

export default function ChannelsPage() {
  const [channels, setChannels] = useState<Channel[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [togglingId, setTogglingId] = useState<string | null>(null)

  const loadChannels = async () => {
    setIsLoading(true)
    const { data } = await api.channels.list()
    if (data) {
      setChannels(data.channels || [])
    }
    setIsLoading(false)
  }

  useEffect(() => {
    loadChannels()
  }, [])

  const handleToggle = async (channel: Channel) => {
    if (!channel.isConfigured) return

    setTogglingId(channel.id)
    try {
      await api.channels.toggle(channel.id, !channel.enabled)
      await loadChannels()
    } catch (error) {
      console.error('Failed to toggle channel:', error)
    }
    setTogglingId(null)
  }

  const getChannelIcon = (name: string) => {
    switch (name) {
      case 'email':
        return <Mail className="h-6 w-6" />
      case 'telegram':
        return <MessageSquare className="h-6 w-6" />
      case 'sms':
        return <Phone className="h-6 w-6" />
      default:
        return <Globe className="h-6 w-6" />
    }
  }

  return (
    <DashboardLayout title="CANALES">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-['Orbitron'] font-bold text-lg text-t-bright">CANALES DE COMUNICACIÓN</h2>
            <p className="font-['Share_Tech_Mono'] text-[11px] text-[#4a4a7a] tracking-[2px]">
              // ADMINISTRA TUS NODOS DE SEÑAL
            </p>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {isLoading ? (
            [1, 2, 3].map((i) => (
              <Card key={i}>
                <CardHeader className="pb-4">
                  <div className="w-[52px] h-[52px] bg-[#12122a] animate-pulse" />
                </CardHeader>
                <CardContent>
                  <div className="h-5 bg-[#12122a] animate-pulse mb-2" />
                  <div className="h-3 bg-[#12122a] animate-pulse w-2/3" />
                </CardContent>
              </Card>
            ))
          ) : (
            channels.map((channel) => (
              <Card key={channel.id} className="cyber-card border-t-2 border-t-cyan/40">
                <CardHeader className="relative">
                  <div className="flex items-start justify-between">
                    <div className="w-[52px] h-[52px] flex items-center justify-center border border-[#00f5ff40] bg-[#00f5ff0a]">
                      <div className="text-cyan">
                        {getChannelIcon(channel.name)}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {channel.isConfigured ? (
                        <Badge variant="cyber-success">
                          <Check className="h-3 w-3" />
                          // ACTIVO
                        </Badge>
                      ) : (
                        <Badge variant="cyber-warning">
                          <Settings className="h-3 w-3" />
                          // PENDIENTE
                        </Badge>
                      )}
                    </div>
                  </div>

                  <CardTitle className="mt-4 font-['Share_Tech_Mono'] text-sm text-t-bright">{channel.label}</CardTitle>
                  <CardDescription className="text-t-secondary text-xs">
                    {channel.description || `Enviar mensajes por ${channel.name}`}
                  </CardDescription>
                </CardHeader>

                <CardContent className="relative">
                  <div className="space-y-4">
                    {!channel.isConfigured && channel.requiredConfig.length > 0 && (
                      <div className="p-3 border border-[#ffb70033] bg-[#ffb70008]">
                        <p className="font-['Share_Tech_Mono'] text-[10px] text-[#ffb700] tracking-[1px] mb-2">
                          // CONFIGURACIÓN REQUERIDA:
                        </p>
                        <ul className="space-y-1">
                          {channel.requiredConfig.map((config) => (
                            <li key={config} className="flex items-center gap-1 font-['Share_Tech_Mono'] text-[10px] text-t-muted">
                              <X className="h-3 w-3 text-amber" />
                              {config}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="separator-cyber" />

                    <div className="flex items-center justify-between pt-2">
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={channel.enabled}
                          onCheckedChange={() => handleToggle(channel)}
                          disabled={!channel.isConfigured || togglingId === channel.id}
                        />
                        <span className="font-['Share_Tech_Mono'] text-[10px] tracking-[1px] text-t-secondary">
                          {channel.enabled ? 'ACTIVO' : 'DESACTIVADO'}
                        </span>
                      </div>

                      {togglingId === channel.id && (
                        <Loader2 className="h-4 w-4 animate-spin text-cyan" />
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-[52px] h-[52px] flex items-center justify-center border border-dashed border-[#2a2a50]">
                <Globe className="h-6 w-6 text-[#2a2a5a]" />
              </div>
              <div>
                <h3 className="font-['Share_Tech_Mono'] text-sm text-t-bright">¿NECESITAS OTRO CANAL?</h3>
                <p className="text-xs text-t-secondary">
                  WhatsApp, Instagram y más canales próximamente. Contáctanos para solicitar integraciones específicas.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
