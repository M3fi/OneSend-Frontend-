'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { DashboardLayout } from '@/components/layout'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { api } from '@/lib/api-client'
import { Plus, Loader2, Send, Clock, Play, ExternalLink } from 'lucide-react'
import { format } from 'date-fns'
import { toast } from 'sonner'

interface Campaign {
  id: string
  name: string
  status: string
  scheduledAt: string | null
  totalRows: number
  processedRows: number
  successRows: number
  failedRows: number
  progressPercentage: number
  createdAt: string
}

const statusConfig: Record<string, { label: string; class: string }> = {
  draft: { label: 'BORRADOR', class: 'text-[#8080b0] border-[#2a2a50] bg-transparent' },
  scheduled: { label: 'PROGRAMADA', class: 'text-cyan border-cyan/40 bg-cyan/10' },
  running: { label: 'ENVIANDO', class: 'text-amber border-amber/40 bg-amber/10 animate-pulse-glow' },
  completed: { label: 'COMPLETADA', class: 'text-[#00ff9f] border-[#00ff9f44] bg-[#00ff9f0d]' },
  failed: { label: 'FALLIDA', class: 'text-magenta border-[#ff2fa044] bg-[#ff2fa00d]' },
  paused: { label: 'PAUSADA', class: 'text-[#bb8fff] border-[#7b2fff44] bg-[#7b2fff0d]' },
}

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [total, setTotal] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [executingId, setExecutingId] = useState<string | null>(null)
  const limit = 10

  const loadCampaigns = useCallback(async () => {
    try {
      const res = await api.campaigns.list({ page: String(page), limit: String(limit) })
      if (res.data) {
        setCampaigns(res.data.data || [])
        setTotal(res.data.total || 0)
      }
    } catch (error) {
      console.error('Failed to load campaigns:', error)
    }
    setIsLoading(false)
  }, [page])

  useEffect(() => {
    loadCampaigns()
  }, [loadCampaigns])

  const hasRunning = campaigns.some((c) => c.status === 'running')
  const hasScheduled = campaigns.some((c) => c.status === 'scheduled')

  // Auto-refresh for running campaigns
  useEffect(() => {
    if (!hasRunning) return
    const interval = setInterval(loadCampaigns, 3000)
    return () => clearInterval(interval)
  }, [hasRunning, loadCampaigns])

  // Auto-execute scheduled campaigns whose time has come (local dev cron simulation)
  useEffect(() => {
    if (!hasScheduled) return
    const interval = setInterval(() => {
      const ready = campaigns.filter((c) => {
        if (c.status !== 'scheduled' || !c.scheduledAt) return false
        return new Date(c.scheduledAt) <= new Date()
      })
      ready.forEach((c) => {
        if (c.id !== executingId) {
          api.campaigns.schedule(c.id, null).then((res) => {
            if (!res.error) loadCampaigns()
          })
        }
      })
    }, 15000)
    return () => clearInterval(interval)
  }, [hasScheduled, campaigns, executingId, loadCampaigns])

  const handleRun = async (campaign: Campaign) => {
    if (campaign.status === 'running') return
    setExecutingId(campaign.id)
    try {
      const res = await api.campaigns.schedule(campaign.id, null)
      if (res.error) {
        toast.error(res.error.message || 'Error al ejecutar campaña')
      } else {
        toast.success('Campaña ejecutada exitosamente')
        loadCampaigns()
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Error al ejecutar campaña')
    }
    setExecutingId(null)
  }

  const getStatusBadge = (status: string) => {
    const config = statusConfig[status] || statusConfig.draft
    return <Badge className={`${config.class} text-[8px] tracking-[1px]`}>{config.label}</Badge>
  }

  const canRun = (status: string) => status === 'draft' || status === 'scheduled'

  return (
    <DashboardLayout title="CAMPAÑAS MASIVAS">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-['Share_Tech_Mono'] text-sm text-t-secondary">
              {total} CAMPAÑA{total !== 1 ? 'S' : ''} REGISTRADA{total !== 1 ? 'S' : ''}
            </h2>
          </div>
          <Link href="/dashboard/campaigns/new">
            <Button variant="cyber-primary" className="h-10">
              <Plus className="h-4 w-4 mr-2" />
              NUEVA CAMPAÑA
            </Button>
          </Link>
        </div>

        <Card className="cyber-card border-t-2 border-t-amber/50">
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-cyan" />
              </div>
            ) : campaigns.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 px-4">
                <Send className="h-10 w-10 text-[#2a2a5a] mb-4" />
                <p className="text-t-secondary font-['Share_Tech_Mono'] text-xs">NO HAY CAMPAÑAS</p>
                <p className="text-[10px] text-t-muted mb-4">Crea tu primera campaña de envío masivo</p>
                <Link href="/dashboard/campaigns/new">
                  <Button variant="cyber-primary" className="h-10">
                    <Plus className="h-4 w-4 mr-2" />
                    CREAR CAMPAÑA
                  </Button>
                </Link>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nombre</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Programada</TableHead>
                    <TableHead>Progreso</TableHead>
                    <TableHead>Resultados</TableHead>
                    <TableHead>Creada</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {campaigns.map((campaign) => (
                    <TableRow key={campaign.id}>
                      <TableCell className="font-['Share_Tech_Mono'] text-xs text-t-bright max-w-[160px] truncate">
                        <Link
                          href={`/dashboard/campaigns/${campaign.id}`}
                          className="hover:text-cyan transition-colors flex items-center gap-1"
                        >
                          {campaign.name}
                          <ExternalLink className="h-3 w-3 text-t-muted opacity-0 group-hover:opacity-100" />
                        </Link>
                      </TableCell>
                      <TableCell>{getStatusBadge(campaign.status)}</TableCell>
                      <TableCell className="text-t-secondary text-xs font-['Share_Tech_Mono']">
                        {campaign.scheduledAt ? (
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3 text-cyan" />
                            {format(new Date(campaign.scheduledAt), 'MMM d, h:mm a')}
                          </div>
                        ) : (
                          <span className="text-t-muted">—</span>
                        )}
                      </TableCell>
                      <TableCell className="min-w-[150px]">
                        <div className="flex items-center gap-2">
                          <Progress value={campaign.progressPercentage} className="h-2 w-20" />
                          <span className="font-['Share_Tech_Mono'] text-[10px] text-t-secondary w-10 text-right">
                            {campaign.progressPercentage}%
                          </span>
                        </div>
                        <span className="font-['Share_Tech_Mono'] text-[9px] text-t-muted">
                          {campaign.processedRows}/{campaign.totalRows} FILAS
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 text-xs">
                          <span className="text-[#00ff9f] font-['Share_Tech_Mono']">{campaign.successRows}</span>
                          <span className="text-t-muted">/</span>
                          <span className="text-magenta font-['Share_Tech_Mono']">{campaign.failedRows}</span>
                        </div>
                      </TableCell>
                      <TableCell className="font-['Share_Tech_Mono'] text-[10px] text-t-muted">
                        {format(new Date(campaign.createdAt), 'MMM d, yyyy')}
                      </TableCell>
                      <TableCell className="text-right">
                        {campaign.status === 'running' ? (
                          <Loader2 className="h-4 w-4 animate-spin text-amber inline-block" />
                        ) : canRun(campaign.status) ? (
                          <Button
                            variant="cyber-outline"
                            size="sm"
                            className="h-7 text-[10px]"
                            onClick={() => handleRun(campaign)}
                            disabled={executingId === campaign.id}
                          >
                            {executingId === campaign.id ? (
                              <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                            ) : (
                              <Play className="h-3 w-3 mr-1" />
                            )}
                            EJECUTAR
                          </Button>
                        ) : (
                          <Link href={`/dashboard/campaigns/${campaign.id}`}>
                            <Button variant="ghost" size="sm" className="h-7 text-[10px]">
                              <ExternalLink className="h-3 w-3 mr-1" />
                              VER
                            </Button>
                          </Link>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {total > limit && (
          <div className="flex justify-center gap-2">
            <Button
              variant="cyber-outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              ANTERIOR
            </Button>
            <span className="flex items-center font-['Share_Tech_Mono'] text-[10px] text-t-muted px-3">
              // PÁGINA {page} DE {Math.ceil(total / limit)}
            </span>
            <Button
              variant="cyber-outline"
              size="sm"
              disabled={page >= Math.ceil(total / limit)}
              onClick={() => setPage((p) => p + 1)}
            >
              SIGUIENTE
            </Button>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
