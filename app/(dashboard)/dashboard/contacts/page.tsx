'use client'

import { useEffect, useState, useCallback } from 'react'
import { DashboardLayout } from '@/components/layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { api } from '@/lib/api-client'
import { Plus, Search, Mail, Phone, Send as SendIcon, Pencil, Trash2, Loader2 } from 'lucide-react'

interface Contact {
  id: string
  name: string
  email: string | null
  phone: string | null
  telegram: string | null
  tags: string[]
  availableChannels: string[]
  createdAt: string
}

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [editingContact, setEditingContact] = useState<Contact | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    telegram: '',
    tags: '',
  })

  const loadContacts = useCallback(async () => {
    setIsLoading(true)
    const params: Record<string, string> = { limit: '50' }
    if (search) params.search = search

    const { data, error } = await api.contacts.list(params)
    if (data && !error) {
      setContacts(data.data || [])
    }
    setIsLoading(false)
  }, [search])

  useEffect(() => {
    loadContacts()
  }, [loadContacts])

  const handleCreate = async () => {
    const { error } = await api.contacts.create({
      name: formData.name,
      email: formData.email || null,
      phone: formData.phone || null,
      telegram: formData.telegram || null,
      tags: formData.tags ? formData.tags.split(',').map((t) => t.trim()) : [],
    })

    if (!error) {
      setIsCreateOpen(false)
      setFormData({ name: '', email: '', phone: '', telegram: '', tags: '' })
      loadContacts()
    }
  }

  const handleEdit = async () => {
    if (!editingContact) return

    const { error } = await api.contacts.update(editingContact.id, {
      name: formData.name,
      email: formData.email || null,
      phone: formData.phone || null,
      telegram: formData.telegram || null,
      tags: formData.tags ? formData.tags.split(',').map((t) => t.trim()) : [],
    })

    if (!error) {
      setIsEditOpen(false)
      setEditingContact(null)
      setFormData({ name: '', email: '', phone: '', telegram: '', tags: '' })
      loadContacts()
    }
  }

  const handleDelete = async (id: string) => {
    if (confirm('¿Estás seguro de que deseas eliminar este contacto?')) {
      const { error } = await api.contacts.delete(id)
      if (!error) {
        loadContacts()
      }
    }
  }

  const openEdit = (contact: Contact) => {
    setEditingContact(contact)
    setFormData({
      name: contact.name,
      email: contact.email || '',
      phone: contact.phone || '',
      telegram: contact.telegram || '',
      tags: contact.tags.join(', '),
    })
    setIsEditOpen(true)
  }

  return (
    <DashboardLayout title="CONTACTOS">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 flex-1 max-w-md">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4a4a7a]" />
              <Input
                placeholder="Buscar contactos..."
                className="pl-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button variant="cyber-primary" className="h-10">
                <Plus className="h-4 w-4 mr-2" />
                AÑADIR CONTACTO
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>// NUEVO SUJETO</DialogTitle>
                <DialogDescription>Registrar nuevo contacto en el sistema</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>// NOMBRE COMPLETO</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Juan Pérez"
                  />
                </div>
                <div className="space-y-2">
                  <Label>// CORREO</Label>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="juan@ejemplo.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label>// TELÉFONO</Label>
                  <Input
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+1234567890"
                  />
                </div>
                <div className="space-y-2">
                  <Label>// TELEGRAM</Label>
                  <Input
                    value={formData.telegram}
                    onChange={(e) => setFormData({ ...formData, telegram: e.target.value })}
                    placeholder="@username"
                  />
                </div>
                <div className="space-y-2">
                  <Label>// ETIQUETAS</Label>
                  <Input
                    value={formData.tags}
                    onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                    placeholder="vip, cliente"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="cyber-outline" onClick={() => setIsCreateOpen(false)}>
                  CANCELAR
                </Button>
                <Button variant="cyber-primary" onClick={handleCreate} disabled={!formData.name}>
                  CREAR CONTACTO
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <Card className="cyber-card border-t-2 border-t-purple/50">
          <CardHeader>
            <CardTitle className="font-['Share_Tech_Mono'] text-sm">// REGISTRO DE SUJETOS</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-cyan" />
              </div>
            ) : contacts.length === 0 ? (
              <div className="text-center py-8 text-t-secondary text-sm">
                No se encontraron contactos. Añade tu primer contacto para comenzar.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Nombre</TableHead>
                    <TableHead>Información</TableHead>
                    <TableHead>Canales</TableHead>
                    <TableHead>Etiquetas</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {contacts.map((contact, idx) => (
                    <TableRow key={contact.id}>
                      <TableCell className="font-['Share_Tech_Mono'] text-cyan text-xs">
                        SUJETO_{(idx + 1).toString().padStart(4, '0')}
                      </TableCell>
                      <TableCell className="font-['Share_Tech_Mono'] text-sm text-t-bright">
                        {contact.name}
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          {contact.email && (
                            <div className="flex items-center gap-2 text-xs text-t-secondary">
                              <Mail className="h-3 w-3 text-cyan" />
                              {contact.email}
                            </div>
                          )}
                          {contact.phone && (
                            <div className="flex items-center gap-2 text-xs text-t-secondary">
                              <Phone className="h-3 w-3 text-purple" />
                              {contact.phone}
                            </div>
                          )}
                          {contact.telegram && (
                            <div className="flex items-center gap-2 text-xs text-t-secondary">
                              <SendIcon className="h-3 w-3 text-[#bb8fff]" />
                              {contact.telegram}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {contact.availableChannels.map((ch) => (
                            <Badge key={ch} variant="outline" className="text-[10px]">
                              {ch}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1 flex-wrap">
                          {contact.tags.map((tag) => (
                            <Badge key={tag} variant="cyber-info" className="text-[10px]">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEdit(contact)}
                            className="text-cyan hover:text-cyan hover:bg-[#00f5ff08]"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(contact.id)}
                            className="text-magenta hover:text-magenta hover:bg-[#ff2fa008]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>// EDITAR SUJETO</DialogTitle>
              <DialogDescription>Actualizar datos del contacto</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>// NOMBRE COMPLETO</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>// CORREO</Label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>// TELÉFONO</Label>
                <Input
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>// TELEGRAM</Label>
                <Input
                  value={formData.telegram}
                  onChange={(e) => setFormData({ ...formData, telegram: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>// ETIQUETAS</Label>
                <Input
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="cyber-outline" onClick={() => setIsEditOpen(false)}>
                CANCELAR
              </Button>
              <Button variant="cyber-primary" onClick={handleEdit} disabled={!formData.name}>
                GUARDAR
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  )
}

