'use client'

import { useEffect, useState, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { DashboardLayout } from '@/components/layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
import {
  Loader2,
  ArrowLeft,
  Play,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  RefreshCw,
} from 'lucide-react'
import { format } from 'date-fns'
import { toast } from 'sonner'

interface CampaignRow {
  id: string
  recipientEmail: string | null
  recipientPhone: string | null
  subject: string | null
  body: string
  channelName: string
  status: string
  errorMsg: string | null
  messageId: string | null
  processedAt: string | null
}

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
  rows?: CampaignRow[]
  pagination?: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

const statusConfig: Record<string, { label: string; class: string }> = {
  draft: { label: 'BORRADOR', class: 'text-[#8080b0] border-[#2a2a50] bg-transparent' },
  scheduled: { label: 'PROGRAMADA', class: 'text-cyan border-cyan/40 bg-cyan/10' },
  running: { label: 'ENVIANDO', class: 'text-amber border-amber/40 bg-amber/10' },
  completed: { label: 'COMPLETADA', class: 'text-[#00ff9f] border-[#00ff9f44] bg-[#00ff9f0d]' },
  failed: { label: 'FALLIDA', class: 'text-magenta border-[#ff2fa044] bg-[#ff2fa00d]' },
  paused: { label: 'PAUSADA', class: 'text-[#bb8fff] border-[#7b2fff44] bg-[#7b2fff0d]' },
}

const rowStatusConfig: Record<string, { icon: typeof CheckCircle; class: string }> = {
  pending: { icon: Clock, class: 'text-[#8080b0]' },
  sent: { icon: CheckCircle, class: 'text-[#00ff9f]' },
  failed: { icon: XCircle, class: 'text-magenta' },
  skipped: { icon: AlertCircle, class: 'text-amber' },
}

export default function CampaignDetailPage() {
  const params = useParams()
  const router = useRouter()
  const campaignId = params.id as string

  const [campaign, setCampaign] = useState<Campaign | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isExecuting, setIsExecuting] = useState(false)
  const [rowsPage, setRowsPage] = useState(1)

  const loadCampaign = useCallback(async (page = rowsPage) => {
    try {
      const res = await api.campaigns.get(`${campaignId}?include=rows&page=${page}&limit=50`)
      if (res.data) {
        setCampaign(res.data)
      } else if (res.error) {
        toast.error(res.error.message || 'Error al cargar campaña')
      }
    } catch (error) {
      toast.error('Error al cargar campaña')
    }
    setIsLoading(false)
  }, [campaignId, rowsPage])

  useEffect(() => {
    loadCampaign()
  }, [loadCampaign])

  const isRunning = campaign?.status === 'running'
  useEffect(() => {
    if (!isRunning) return
    const interval = setInterval(() => loadCampaign(rowsPage), 3000)
    return () => clearInterval(interval)
  }, [isRunning, loadCampaign, rowsPage])

  const handleRun = async () => {
    setIsExecuting(true)
    try {
      const res = await api.campaigns.schedule(campaignId, null)
      if (res.error) {
        toast.error(res.error.message || 'Error al ejecutar campaña')
      } else {
        toast.success('Campaña ejecutada')
        loadCampaign()
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Error al ejecutar')
    }
    setIsExecuting(false)
  }

  const canRun = campaign && (campaign.status === 'draft' || campaign.status === 'scheduled')

  if (isLoading) {
    return (
      <DashboardLayout title="CAMPAÑA">
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-cyan" />
        </div>
      </DashboardLayout>
    )
  }

  if (!campaign) {
    return (
      <DashboardLayout title="CAMPAÑA">
        <div className="text-center py-20">
          <p className="font-['Share_Tech_Mono'] text-sm text-t-muted">CAMPAÑA NO ENCONTRADA</p>
          <Button variant="cyber-outline" className="mt-4" onClick={() => router.push('/dashboard/campaigns')}>
            VOLVER
          </Button>
        </div>
      </DashboardLayout>
    )
  }

  const statusInfo = statusConfig[campaign.status] || statusConfig.draft

  return (
    <DashboardLayout title={campaign.name}>
      <div className="space-y-6">
        {/* Back button */}
        <Button variant="ghost" size="sm" onClick={() => router.push('/dashboard/campaigns')} className="h-8">
          <ArrowLeft className="h-4 w-4 mr-2" />
          <span className="font-['Share_Tech_Mono'] text-[10px]">VOLVER A CAMPAÑAS</span>
        </Button>

        {/* Campaign header */}
        <Card className="cyber-card border-t-2 border-t-amber/50">
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <h1 className="font-['Orbitron'] text-lg text-t-bright">{campaign.name}</h1>
                  <Badge className={`${statusInfo.class} text-[10px] tracking-[1px]`}>{statusInfo.label}</Badge>
                  {isRunning && <Loader2 className="h-4 w-4 animate-spin text-amber" />}
                </div>
                <div className="flex gap-6 text-[10px] font-['Share_Tech_Mono']">
                  <span className="text-t-muted">
                    CREADA: {format(new Date(campaign.createdAt), 'dd/MM/yyyy HH:mm')}
                  </span>
                  {campaign.scheduledAt && (
                    <span className="text-t-muted">
                      PROGRAMADA: {format(new Date(campaign.scheduledAt), 'dd/MM/yyyy HH:mm')}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                {canRun && (
                  <Button
                    variant="cyber-primary"
                    size="sm"
                    onClick={handleRun}
                    disabled={isExecuting}
                    className="h-9"
                  >
                    {isExecuting ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Play className="h-4 w-4 mr-2" />
                    )}
                    EJECUTAR AHORA
                  </Button>
                )}
                {isRunning && (
                  <Button variant="cyber-outline" size="sm" onClick={() => loadCampaign()} className="h-9">
                    <RefreshCw className="h-4 w-4 mr-2" />
                    REFRESCAR
                  </Button>
                )}
              </div>
            </div>

            {/* Progress */}
            <div className="mt-6 grid grid-cols-4 gap-4">
              <div className="p-3 border border-[#1a1a38]/50 bg-[#06060f]">
                <p className="font-['Share_Tech_Mono'] text-[9px] text-t-muted">// PROGRESO</p>
                <div className="flex items-center gap-2 mt-2">
                  <Progress value={campaign.progressPercentage} className="h-3 flex-1" />
                  <span className="font-['Share_Tech_Mono'] text-xs text-t-bright w-10 text-right">
                    {campaign.progressPercentage}%
                  </span>
                </div>
                <p className="font-['Share_Tech_Mono'] text-[9px] text-t-muted mt-1">
                  {campaign.processedRows} / {campaign.totalRows} FILAS
                </p>
              </div>
              <div className="p-3 border border-[#1a1a38]/50 bg-[#06060f]">
                <p className="font-['Share_Tech_Mono'] text-[9px] text-t-muted">// ENVIADOS</p>
                <p className="font-['Share_Tech_Mono'] text-lg text-[#00ff9f] mt-1">{campaign.successRows}</p>
              </div>
              <div className="p-3 border border-[#1a1a38]/50 bg-[#06060f]">
                <p className="font-['Share_Tech_Mono'] text-[9px] text-t-muted">// FALLIDOS</p>
                <p className="font-['Share_Tech_Mono'] text-lg text-magenta mt-1">{campaign.failedRows}</p>
              </div>
              <div className="p-3 border border-[#1a1a38]/50 bg-[#06060f]">
                <p className="font-['Share_Tech_Mono'] text-[9px] text-t-muted">// PENDIENTES</p>
                <p className="font-['Share_Tech_Mono'] text-lg text-[#8080b0] mt-1">
                  {campaign.totalRows - campaign.processedRows}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Rows table */}
        {campaign.rows && (
          <Card className="cyber-card border-t-2 border-t-purple/50">
            <CardHeader>
              <CardTitle className="font-['Share_Tech_Mono'] text-sm">// FILAS DE LA CAMPAÑA</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>#</TableHead>
                    <TableHead>Destinatario</TableHead>
                    <TableHead>Canal</TableHead>
                    <TableHead>Mensaje</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Error</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {campaign.rows.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-t-muted font-['Share_Tech_Mono'] text-[10px] py-8">
                        SIN FILAS
                      </TableCell>
                    </TableRow>
                  ) : (
                    campaign.rows.map((row, idx) => {
                      const rowNum = ((campaign.pagination?.page || 1) - 1) * (campaign.pagination?.limit || 50) + idx + 1
                      const rConfig = rowStatusConfig[row.status] || rowStatusConfig.pending
                      const RIcon = rConfig.icon
                      return (
                        <TableRow key={row.id}>
                          <TableCell className="font-['Share_Tech_Mono'] text-[10px] text-t-muted">{rowNum}</TableCell>
                          <TableCell className="font-['Share_Tech_Mono'] text-xs text-t-bright">
                            {row.recipientEmail || row.recipientPhone || '—'}
                          </TableCell>
                          <TableCell>
                            <Badge className="text-[8px] tracking-[1px] uppercase border-cyan/30 text-cyan bg-cyan/5">
                              {row.channelName}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-['Share_Tech_Mono'] text-[10px] text-t-secondary max-w-[200px] truncate">
                            {row.body || '—'}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <RIcon className={`h-3 w-3 ${rConfig.class}`} />
                              <span className={`font-['Share_Tech_Mono'] text-[10px] ${rConfig.class}`}>
                                {row.status.toUpperCase()}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="font-['Share_Tech_Mono'] text-[9px] text-magenta max-w-[150px] truncate">
                            {row.errorMsg || '—'}
                          </TableCell>
                        </TableRow>
                      )
                    })
                  )}
                </TableBody>
              </Table>

              {/* Pagination */}
              {campaign.pagination && campaign.pagination.totalPages > 1 && (
                <div className="flex justify-center items-center gap-2 p-4 border-t border-[#1a1a38]/50">
                  <Button
                    variant="cyber-outline"
                    size="sm"
                    className="h-7 text-[10px]"
                    disabled={rowsPage <= 1}
                    onClick={() => {
                      setRowsPage((p) => p - 1)
                      loadCampaign(rowsPage - 1)
                    }}
                  >
                    ANTERIOR
                  </Button>
                  <span className="font-['Share_Tech_Mono'] text-[10px] text-t-muted">
                    {rowsPage} / {campaign.pagination.totalPages}
                  </span>
                  <Button
                    variant="cyber-outline"
                    size="sm"
                    className="h-7 text-[10px]"
                    disabled={rowsPage >= campaign.pagination.totalPages}
                    onClick={() => {
                      setRowsPage((p) => p + 1)
                      loadCampaign(rowsPage + 1)
                    }}
                  >
                    SIGUIENTE
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  )
}
