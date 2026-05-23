'use client'

import { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { DashboardLayout } from '@/components/layout'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { api } from '@/lib/api-client'
import {
  Upload,
  Download,
  FileText,
  Check,
  Loader2,
  AlertCircle,
  ClipboardCopy,
  CalendarIcon,
  Clock,
  ArrowLeft,
  Send,
  Save,
} from 'lucide-react'
import { toast } from 'sonner'
import { format } from 'date-fns'

interface UploadResult {
  url: string
  publicId: string
  format: string
  bytes: number
  uploadedAt: string
}

interface CsvUploadResult {
  campaignId: string
  totalRows: number
  validRows: number
  invalidRows: number
  errors: Array<{ row: number; field: string; message: string }>
}

type Step = 'form' | 'uploading' | 'preview' | 'executing' | 'done'

export default function NewCampaignPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined)
  const [selectedTime, setSelectedTime] = useState('12:00')
  const [step, setStep] = useState<Step>('form')
  const [isCreating, setIsCreating] = useState(false)
  const [isExecuting, setIsExecuting] = useState(false)
  const [campaignId, setCampaignId] = useState<string | null>(null)
  const [campaignStatus, setCampaignStatus] = useState<string>('')

  const scheduledAt = useMemo(() => {
    if (!selectedDate) return ''
    const [hours, minutes] = selectedTime.split(':').map(Number)
    const date = new Date(selectedDate)
    date.setHours(hours, minutes, 0, 0)
    return date.toISOString()
  }, [selectedDate, selectedTime])

  const [attachmentUrl, setAttachmentUrl] = useState('')
  const [isUploadingAttachment, setIsUploadingAttachment] = useState(false)

  const [csvResult, setCsvResult] = useState<CsvUploadResult | null>(null)
  const [csvFileName, setCsvFileName] = useState('')

  const handleAttachmentUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const allowed = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf']
    if (!allowed.includes(file.type)) {
      toast.error('Tipo de archivo no permitido. Usa jpg, png, gif o pdf')
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error('El archivo excede el máximo de 10MB')
      return
    }

    setIsUploadingAttachment(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('folder', 'bulk-send')

      const res = await fetch('/api/attachments/upload', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error?.message || 'Error al subir archivo')
      }

      const data: UploadResult = await res.json()
      setAttachmentUrl(data.url)
      toast.success('Archivo subido exitosamente')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Error al subir archivo')
    }
    setIsUploadingAttachment(false)
  }

  const copyUrl = () => {
    if (attachmentUrl) {
      navigator.clipboard.writeText(attachmentUrl)
      toast.success('URL copiada al portapapeles')
    }
  }

  // Create campaign + upload CSV
  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!name.trim()) {
      toast.error('Primero asigna un nombre a la campaña')
      return
    }

    setIsCreating(true)
    setStep('uploading')
    setCsvFileName(file.name)

    try {
      const createRes = await api.campaigns.create({ name: name.trim(), scheduledAt: scheduledAt || null })
      if (!createRes.data) {
        throw new Error(createRes.error?.message || 'Error al crear campaña')
      }
      const newId = createRes.data.id
      setCampaignId(newId)

      const formData = new FormData()
      formData.append('file', file)

      const csvRes = await fetch(`/api/bulk-campaigns/${newId}/upload-csv`, {
        method: 'POST',
        body: formData,
        credentials: 'include',
      })

      // Read response body regardless of status
      const responseBody = await csvRes.json()

      // Check if API returned an error
      if (!csvRes.ok) {
        const errorMsg = responseBody?.error?.message || responseBody?.message || 'Error al procesar archivo'
        throw new Error(errorMsg)
      }

      const csvData: CsvUploadResult = responseBody
      setCsvResult(csvData)

      if (csvData.validRows > 0) {
        setStep('preview')
        toast.success(`${csvData.validRows} filas válidas cargadas`)
      } else {
        // Show validation errors if present
        const detail = csvData.errors?.length
          ? `: ${csvData.errors[0].message}`
          : ''
        toast.error(`No se encontraron filas válidas${detail}`)
        setStep('form')
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Error al procesar CSV')
      setStep('form')
    }
    setIsCreating(false)
  }

  // Execute immediately
  const handleExecuteNow = async () => {
    if (!campaignId) return
    setIsExecuting(true)
    setStep('executing')
    try {
      const res = await fetch(`/api/bulk-campaigns/${campaignId}/schedule`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scheduledAt: null }),
        credentials: 'include',
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error?.message || 'Error al ejecutar')
      }

      setCampaignStatus(data.status || 'completed')
      setStep('done')
      toast.success(
        data.status === 'completed'
          ? `Campaña completada: ${data.successRows || 0} enviados, ${data.failedRows || 0} fallidos`
          : 'Campaña iniciada exitosamente'
      )
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Error al ejecutar')
      setStep('preview')
    }
    setIsExecuting(false)
  }

  // Schedule for later
  const handleSchedule = async () => {
    if (!campaignId) return
    setIsExecuting(true)
    setStep('executing')
    try {
      const res = await fetch(`/api/bulk-campaigns/${campaignId}/schedule`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scheduledAt: scheduledAt || null }),
        credentials: 'include',
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error?.message || 'Error al programar')
      }

      setCampaignStatus(data.status || 'scheduled')
      setStep('done')
      toast.success(
        data.status === 'scheduled'
          ? 'Campaña programada exitosamente'
          : 'Campaña ejecutada exitosamente'
      )
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Error al programar')
      setStep('preview')
    }
    setIsExecuting(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file) {
      const input = document.createElement('input')
      input.type = 'file'
      const dt = new DataTransfer()
      dt.items.add(file)
      input.files = dt.files
      const event = new Event('change', { bubbles: true })
      Object.defineProperty(event, 'target', { value: input, writable: false })
      handleCsvUpload(event as unknown as React.ChangeEvent<HTMLInputElement>)
    }
  }

  return (
    <DashboardLayout title="NUEVA CAMPAÑA">
      <div className="space-y-6 max-w-3xl">
        {/* Navigation */}
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={() => router.push('/dashboard/campaigns')} className="h-8">
            <ArrowLeft className="h-4 w-4 mr-2" />
            <span className="font-['Share_Tech_Mono'] text-[10px]">VOLVER A CAMPAÑAS</span>
          </Button>
          <Link href="/dashboard/campaigns">
            <Button variant="cyber-outline" size="sm" className="h-8 text-[10px]">
              VER LISTA DE CAMPAÑAS
            </Button>
          </Link>
        </div>

        <Card className="cyber-card border-t-2 border-t-amber/50">
          <CardHeader>
            <CardTitle className="font-['Share_Tech_Mono'] text-sm">// CREAR CAMPAÑA MASIVA</CardTitle>
            <CardDescription>
              Configura los datos básicos, sube un adjunto opcional y carga el archivo con los destinatarios
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            {/* SECTION 1: Basic info */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 flex items-center justify-center border border-[#00f5ff40] bg-[#00f5ff0a] text-cyan font-['Share_Tech_Mono'] text-xs font-bold">
                  1
                </div>
                <h3 className="font-['Share_Tech_Mono'] text-sm text-t-bright">DATOS BÁSICOS</h3>
              </div>
              <div className="space-y-2 pl-9">
                <Label>// NOMBRE DE CAMPAÑA</Label>
                <Input
                  placeholder="Ej: Oferta Black Friday"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={step !== 'form'}
                />
              </div>
              <div className="space-y-2 pl-9">
                <Label>// PROGRAMAR ENVÍO</Label>
                <div className="flex gap-2">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="cyber-outline"
                        className="flex-1 justify-start text-left font-['Share_Tech_Mono'] h-10"
                        disabled={step !== 'form'}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4 text-cyan" />
                        {selectedDate ? (
                          <span className="text-t-bright">{format(selectedDate, 'dd/MM/yyyy')}</span>
                        ) : (
                          <span className="text-t-muted">Seleccionar fecha</span>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={selectedDate}
                        onSelect={setSelectedDate}
                        disabled={{ before: new Date() }}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4 text-t-muted" />
                    <select
                      value={selectedTime}
                      onChange={(e) => setSelectedTime(e.target.value)}
                      disabled={step !== 'form'}
                      className="bg-[#0a0a1a] border border-[#2a2a50] text-t-bright font-['Share_Tech_Mono'] text-xs h-10 px-2 rounded focus:outline-none focus:border-cyan/50"
                    >
                      {Array.from({ length: 24 }, (_, h) =>
                        Array.from({ length: 4 }, (_, m) => {
                          const hour = h.toString().padStart(2, '0')
                          const min = (m * 15).toString().padStart(2, '0')
                          const val = `${hour}:${min}`
                          return (
                            <option key={val} value={val}>
                              {hour}:{min}
                            </option>
                          )
                        })
                      )}
                    </select>
                  </div>
                </div>
                {selectedDate && (
                  <p className="font-['Share_Tech_Mono'] text-[11px] text-cyan/70 tracking-[1px]">
                    // {format(selectedDate, "EEEE, d 'de' MMMM 'del' yyyy")} a las {selectedTime}
                  </p>
                )}
                <p className="font-['Share_Tech_Mono'] text-[11px] text-t-muted tracking-[1px]">// SI NO SELECCIONAS FECHA, EL ENVÍO SERÁ INMEDIATO</p>
              </div>
            </div>

            <div className="separator-cyber" />

            {/* SECTION 2: Attachment */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 flex items-center justify-center border border-[#00f5ff40] bg-[#00f5ff0a] text-cyan font-['Share_Tech_Mono'] text-xs font-bold">
                  2
                </div>
                <h3 className="font-['Share_Tech_Mono'] text-sm text-t-bright">ADJUNTO (OPCIONAL)</h3>
              </div>
              <div className="pl-9 space-y-3">
                <div className="border-2 border-dashed border-[#2a2a50] p-6 text-center hover:border-cyan/50 transition-colors">
                  <Upload className="h-8 w-8 mx-auto text-t-muted mb-2" />
                  <p className="font-['Share_Tech_Mono'] text-xs text-t-secondary mb-2">Arrastra un archivo o haz clic para subir</p>
                  <p className="font-['Share_Tech_Mono'] text-[9px] text-t-muted">jpg, png, gif, pdf — máximo 10MB</p>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.gif,.pdf"
                    onChange={handleAttachmentUpload}
                    className="hidden"
                    id="attachment-input"
                    disabled={step !== 'form'}
                  />
                  <Button
                    variant="cyber-outline"
                    size="sm"
                    className="mt-3"
                    onClick={() => document.getElementById('attachment-input')?.click()}
                    disabled={step !== 'form' || isUploadingAttachment}
                  >
                    {isUploadingAttachment ? (
                      <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> SUBIENDO...</>
                    ) : (
                      <><Upload className="h-4 w-4 mr-2" /> SELECCIONAR ARCHIVO</>
                    )}
                  </Button>
                </div>
                {attachmentUrl && (
                  <div className="flex items-center gap-2 p-3 border border-[#00ff9f44] bg-[#00ff9f0d]">
                    <Check className="h-4 w-4 text-[#00ff9f] shrink-0" />
                    <span className="font-['Share_Tech_Mono'] text-[10px] text-t-primary truncate flex-1">{attachmentUrl}</span>
                    <Button variant="ghost" size="sm" className="h-7 px-2" onClick={copyUrl}>
                      <ClipboardCopy className="h-3 w-3 text-t-muted" />
                    </Button>
                  </div>
                )}
              </div>
            </div>

            <div className="separator-cyber" />

            {/* SECTION 3: Spreadsheet */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 flex items-center justify-center border border-[#00f5ff40] bg-[#00f5ff0a] text-cyan font-['Share_Tech_Mono'] text-xs font-bold">
                  3
                </div>
                <h3 className="font-['Share_Tech_Mono'] text-sm text-t-bright">CARGAR DATOS (XLSX O CSV)</h3>
              </div>
              <div className="pl-9 space-y-3">
                <a
                  href="/api/bulk-campaigns/excel-template"
                  download
                  className="inline-flex items-center gap-2 font-['Share_Tech_Mono'] text-[10px] text-cyan hover:text-cyan/80 tracking-[1px]"
                >
                  <Download className="h-4 w-4" />
                  DESCARGAR PLANTILLA
                </a>

                <div
                  className="border-2 border-dashed border-[#2a2a50] p-6 text-center hover:border-cyan/50 transition-colors"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleDrop}
                >
                  <FileText className="h-8 w-8 mx-auto text-t-muted mb-2" />
                  <p className="font-['Share_Tech_Mono'] text-xs text-t-secondary mb-2">Arrastra tu archivo aquí o haz clic para seleccionar</p>
                  <p className="font-['Share_Tech_Mono'] text-[9px] text-t-muted">Máximo 5MB — Formatos: xlsx o csv</p>
                  <input
                    type="file"
                    accept=".xlsx,.csv"
                    onChange={handleCsvUpload}
                    className="hidden"
                    id="csv-input"
                    disabled={step !== 'form'}
                  />
                  <Button
                    variant="cyber-outline"
                    size="sm"
                    className="mt-3"
                    onClick={() => document.getElementById('csv-input')?.click()}
                    disabled={step !== 'form' || isCreating}
                  >
                    {isCreating ? (
                      <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> PROCESANDO...</>
                    ) : (
                      <><Upload className="h-4 w-4 mr-2" /> SELECCIONAR ARCHIVO</>
                    )}
                  </Button>
                </div>

                {csvFileName && (
                  <div className="flex items-center gap-2 font-['Share_Tech_Mono'] text-[10px] text-t-secondary">
                    <FileText className="h-4 w-4" />
                    {csvFileName}
                  </div>
                )}

                {/* Upload & execute button (only when valid rows exist) */}
                {campaignId && step === 'form' && csvResult && csvResult.validRows > 0 && (
                  <div className="flex gap-2 pt-2">
                    <Button
                      variant="cyber-primary"
                      className="flex-1"
                      onClick={handleExecuteNow}
                      disabled={isExecuting}
                    >
                      {isExecuting ? (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <Send className="h-4 w-4 mr-2" />
                      )}
                      ENVIAR AHORA
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Upload progress */}
        {step === 'uploading' && (
          <Card className="border-t-2 border-t-cyan/50">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <Loader2 className="h-5 w-5 animate-spin text-cyan" />
                <div className="flex-1">
                  <p className="font-['Share_Tech_Mono'] text-xs text-t-bright">PROCESANDO ARCHIVO...</p>
                  <Progress value={50} className="h-1 mt-2" />
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Executing progress */}
        {step === 'executing' && (
          <Card className="border-t-2 border-t-amber/50">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <Loader2 className="h-5 w-5 animate-spin text-amber" />
                <div className="flex-1">
                  <p className="font-['Share_Tech_Mono'] text-xs text-t-bright">EJECUTANDO CAMPAÑA...</p>
                  <p className="font-['Share_Tech_Mono'] text-[10px] text-t-muted mt-1">PROCESANDO FILAS, ESTO PUEDE TOMAR UN MOMENTO</p>
                  <Progress value={75} className="h-1 mt-2" />
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Preview */}
        {step === 'preview' && csvResult && (
          <Card className="cyber-card border-t-2 border-t-amber/50">
            <CardHeader>
              <CardTitle className="font-['Share_Tech_Mono'] text-sm">// VISTA PREVIA</CardTitle>
              <CardDescription>Revisa los datos antes de enviar la campaña</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4 text-xs">
                <Badge variant="cyber-success">
                  {csvResult.validRows} VÁLIDAS
                </Badge>
                {csvResult.invalidRows > 0 && (
                  <Badge variant="cyber-danger">
                    {csvResult.invalidRows} ERRORES
                  </Badge>
                )}
                <span className="font-['Share_Tech_Mono'] text-[10px] text-t-muted">{csvResult.totalRows} TOTAL</span>
              </div>

              {(csvResult.errors?.length ?? 0) > 0 && (
                <div className="space-y-2">
                  <p className="font-['Share_Tech_Mono'] text-[10px] text-magenta flex items-center gap-1">
                    <AlertCircle className="h-4 w-4" />
                    ERRORES DE VALIDACIÓN
                  </p>
                  <div className="max-h-32 overflow-y-auto space-y-1">
                    {(csvResult.errors ?? []).slice(0, 10).map((err, i) => (
                      <p key={i} className="font-['Share_Tech_Mono'] text-[10px] text-magenta">
                        FILA {err.row}: <span className="font-bold">{err.field}</span> — {err.message}
                      </p>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <p className="font-['Share_Tech_Mono'] text-xs text-t-bright">RESUMEN</p>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="p-3 border border-[#1a1a38]/50 bg-[#06060f]">
                    <p className="font-['Share_Tech_Mono'] text-[9px] text-t-muted">// NOMBRE</p>
                    <p className="font-['Share_Tech_Mono'] text-xs text-t-bright">{name}</p>
                  </div>
                  <div className="p-3 border border-[#1a1a38]/50 bg-[#06060f]">
                    <p className="font-['Share_Tech_Mono'] text-[9px] text-t-muted">// PROGRAMACIÓN</p>
                    <p className="font-['Share_Tech_Mono'] text-xs text-t-bright">
                      {scheduledAt ? new Date(scheduledAt).toLocaleString() : 'INMEDIATO'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  variant="cyber-primary"
                  className="flex-1"
                  onClick={handleExecuteNow}
                  disabled={isExecuting}
                >
                  {isExecuting ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4 mr-2" />
                  )}
                  ENVIAR AHORA
                </Button>
                {selectedDate && (
                  <Button
                    variant="cyber-outline"
                    className="flex-1"
                    onClick={handleSchedule}
                    disabled={isExecuting}
                  >
                    <CalendarIcon className="h-4 w-4 mr-2" />
                    PROGRAMAR PARA {format(selectedDate, 'dd/MM')}
                  </Button>
                )}
                <Button
                  variant="ghost"
                  onClick={() => { setStep('form'); setCampaignId(null); setCsvResult(null) }}
                >
                  CANCELAR
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Done */}
        {step === 'done' && (
          <Card className="border border-[#00ff9f44] border-t-2 border-t-green bg-[#00ff9f06]">
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 flex items-center justify-center mx-auto mb-4 border border-[#00ff9f44] bg-[#00ff9f0d]">
                <Check className="h-8 w-8 text-[#00ff9f]" />
              </div>
              <h3 className="font-['Orbitron'] font-bold text-lg text-t-bright mb-2">
                {campaignStatus === 'scheduled' ? '// CAMPAÑA PROGRAMADA' : '// CAMPAÑA COMPLETADA'}
              </h3>
              <p className="font-['Share_Tech_Mono'] text-xs text-t-secondary mb-6">
                {campaignStatus === 'scheduled'
                  ? `SE TRANSMITIRÁ AUTOMÁTICAMENTE EL ${new Date(scheduledAt).toLocaleString()}`
                  : 'LOS MENSAJES SE HAN PROCESADO'}
              </p>
              <div className="flex gap-3 justify-center">
                <Button
                  variant="cyber-primary"
                  onClick={() => router.push('/dashboard/campaigns')}
                >
                  VER CAMPAÑAS
                </Button>
                <Button
                  variant="cyber-outline"
                  onClick={() => {
                    setStep('form')
                    setName('')
                    setSelectedDate(undefined)
                    setSelectedTime('12:00')
                    setAttachmentUrl('')
                    setCsvResult(null)
                    setCampaignId(null)
                    setCampaignStatus('')
                  }}
                >
                  CREAR OTRA
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  )
}
