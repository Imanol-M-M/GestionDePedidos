'use client'

import { useMemo, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Eye,
  ListChecks,
  Plus,
  RotateCcw,
  ShieldCheck,
  User,
} from 'lucide-react'

import {
  type Activity,
  type UserRole,
  TEAM_MEMBERS,
  formatDateTime,
  todayISO,
} from '@/lib/data'
import type { NewActivityInput } from '@/hooks/use-app-data'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'

type Props = {
  activities: Activity[]
  currentUser: string
  currentRole: UserRole
  onCreate: (input: NewActivityInput) => void
  onSubmitForReview: (id: string, note?: string) => void
  onApprove: (id: string, note?: string) => void
  onReject: (id: string, reason: string) => void
}

type ActivityFilter = 'all' | 'mine' | 'pending' | 'in_review' | 'approved'

const PRIORITY_LABELS: Record<Activity['priority'], { label: string; className: string }> = {
  high: { label: 'Alta', className: 'bg-destructive/10 text-destructive border-destructive/20' },
  medium: { label: 'Media', className: 'bg-amber-500/10 text-amber-700 border-amber-500/20' },
  low: { label: 'Baja', className: 'bg-secondary text-secondary-foreground border-border' },
}

export function ActivitiesPanel({
  activities,
  currentUser,
  currentRole,
  onCreate,
  onSubmitForReview,
  onApprove,
  onReject,
}: Props) {
  const isSupervisor = currentRole === 'supervisor'

  // Estados del modal de creación
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [detail, setDetail] = useState('')
  const [date, setDate] = useState(todayISO)
  const [time, setTime] = useState('')
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium')
  const [assignedTo, setAssignedTo] = useState<string>('Equipo')

  // Filtros y acciones inline por actividad
  const [filter, setFilter] = useState<ActivityFilter>('all')
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null)
  const [noteText, setNoteText] = useState('')
  const [rejectingId, setRejectingId] = useState<string | null>(null)
  const [rejectReason, setRejectReason] = useState('')

  const counts = useMemo(
    () => ({
      all: activities.length,
      mine: activities.filter(
        (a) => a.assignedTo === currentUser || a.assignedTo === 'Equipo',
      ).length,
      pending: activities.filter((a) => a.status === 'pending' || a.status === 'rejected').length,
      in_review: activities.filter((a) => a.status === 'in_review').length,
      approved: activities.filter((a) => a.status === 'approved').length,
    }),
    [activities, currentUser],
  )

  const filteredActivities = useMemo(() => {
    return activities.filter((a) => {
      if (filter === 'mine') return a.assignedTo === currentUser || a.assignedTo === 'Equipo'
      if (filter === 'pending') return a.status === 'pending' || a.status === 'rejected'
      if (filter === 'in_review') return a.status === 'in_review'
      if (filter === 'approved') return a.status === 'approved'
      return true
    })
  }, [activities, filter, currentUser])

  const handleCreate = () => {
    if (!title.trim()) return

    onCreate({
      title: title.trim(),
      detail: detail.trim(),
      date,
      time,
      priority,
      assignedTo,
    })

    setTitle('')
    setDetail('')
    setDate(todayISO)
    setTime('')
    setPriority('medium')
    setAssignedTo('Equipo')
    setOpen(false)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Actividades operativas</h2>
          <p className="text-sm text-muted-foreground">
            {counts.approved} de {activities.length} aprobadas
            {counts.in_review > 0 && ` · ${counts.in_review} en revisión`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger
              render={
                <Button type="button" className="gap-1.5">
                  <Plus className="size-4" aria-hidden="true" />
                  Nueva actividad
                </Button>
              }
            />

            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>Nueva Actividad</DialogTitle>
                <DialogDescription>
                  Asigna una tarea operativa al equipo o a un trabajador específico.
                </DialogDescription>
              </DialogHeader>

              <div className="grid gap-4 py-2">
                <div className="space-y-1.5">
                  <Label htmlFor="activity-title">Título</Label>
                  <Input
                    id="activity-title"
                    placeholder="Ej. Revisar cámara de refrigeración"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="activity-detail">Descripción / Instrucciones</Label>
                  <Textarea
                    id="activity-detail"
                    placeholder="Describe lo que se debe realizar..."
                    value={detail}
                    onChange={(e) => setDetail(e.target.value)}
                    rows={3}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="activity-assigned">Asignar a</Label>
                    <Select value={assignedTo} onValueChange={(v) => v && setAssignedTo(v)}>
                      <SelectTrigger id="activity-assigned">
                        <SelectValue placeholder="Selecciona responsable" />
                      </SelectTrigger>
                      <SelectContent>
                        {TEAM_MEMBERS.map((member) => (
                          <SelectItem key={member} value={member}>
                            {member}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="activity-priority">Prioridad</Label>
                    <Select
                      value={priority}
                      onValueChange={(value) => {
                        if (value === 'low' || value === 'medium' || value === 'high') {
                          setPriority(value)
                        }
                      }}
                    >
                      <SelectTrigger id="activity-priority">
                        <SelectValue placeholder="Selecciona prioridad" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Baja</SelectItem>
                        <SelectItem value="medium">Media</SelectItem>
                        <SelectItem value="high">Alta</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="activity-date">Fecha</Label>
                    <Input
                      id="activity-date"
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="activity-time">Hora límite</Label>
                    <Input
                      id="activity-time"
                      type="time"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                  Cancelar
                </Button>
                <Button type="button" onClick={handleCreate} disabled={!title.trim()}>
                  Crear actividad
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Filtros rápidos */}
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          variant={filter === 'all' ? 'default' : 'outline'}
          onClick={() => setFilter('all')}
        >
          Todas ({counts.all})
        </Button>
        <Button
          type="button"
          size="sm"
          variant={filter === 'mine' ? 'default' : 'outline'}
          onClick={() => setFilter('mine')}
        >
          Asignadas a mí ({counts.mine})
        </Button>
        <Button
          type="button"
          size="sm"
          variant={filter === 'pending' ? 'default' : 'outline'}
          onClick={() => setFilter('pending')}
        >
          Pendientes ({counts.pending})
        </Button>
        <Button
          type="button"
          size="sm"
          variant={filter === 'in_review' ? 'default' : 'outline'}
          onClick={() => setFilter('in_review')}
        >
          En revisión ({counts.in_review})
        </Button>
        <Button
          type="button"
          size="sm"
          variant={filter === 'approved' ? 'default' : 'outline'}
          onClick={() => setFilter('approved')}
        >
          Aprobadas ({counts.approved})
        </Button>
      </div>

      {/* Listado de actividades */}
      <Card>
        <CardContent className="p-0">
          {filteredActivities.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
              <div className="flex size-12 items-center justify-center rounded-full bg-secondary">
                <ListChecks className="size-6 text-muted-foreground" aria-hidden="true" />
              </div>
              <div>
                <p className="font-medium text-foreground">Sin actividades en esta vista</p>
                <p className="text-sm text-muted-foreground">
                  Cambia el filtro o crea una nueva actividad operativa.
                </p>
              </div>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {filteredActivities.map((activity) => {
                const isApproved = activity.status === 'approved'
                const isInReview = activity.status === 'in_review'
                const isRejected = activity.status === 'rejected'
                const isPending = activity.status === 'pending'
                const priorityMeta = PRIORITY_LABELS[activity.priority]

                return (
                  <li
                    key={activity.id}
                    className={cn(
                      'space-y-3 p-4 transition-colors',
                      isApproved && 'bg-secondary/30',
                    )}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={cn(
                              'text-sm font-semibold',
                              isApproved ? 'text-muted-foreground line-through' : 'text-foreground',
                            )}
                          >
                            {activity.title}
                          </span>

                          <Badge variant="outline" className={cn('text-[11px]', priorityMeta.className)}>
                            {priorityMeta.label}
                          </Badge>

                          {isApproved && (
                            <Badge className="gap-1 bg-primary text-primary-foreground">
                              <CheckCircle2 className="size-3" aria-hidden="true" />
                              Aprobada
                            </Badge>
                          )}
                          {isInReview && (
                            <Badge className="gap-1 bg-amber-500 text-white">
                              <Eye className="size-3" aria-hidden="true" />
                              En revisión
                            </Badge>
                          )}
                          {isRejected && (
                            <Badge variant="destructive" className="gap-1">
                              <RotateCcw className="size-3" aria-hidden="true" />
                              Devuelta
                            </Badge>
                          )}
                        </div>

                        {activity.detail && (
                          <p className="text-xs text-muted-foreground">{activity.detail}</p>
                        )}

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1">
                            <User className="size-3.5" aria-hidden="true" />
                            Asignado: <strong className="font-medium text-foreground">{activity.assignedTo}</strong>
                          </span>
                          <span>
                            Creó: <strong className="font-medium text-foreground">{activity.createdBy}</strong>
                          </span>
                          {activity.time && (
                            <span className="inline-flex items-center gap-1 text-primary">
                              <Clock className="size-3" aria-hidden="true" />
                              {activity.time}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Alerta si fue devuelta por un supervisor */}
                    {isRejected && activity.reviewNote && (
                      <div className="flex items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/10 p-2.5 text-xs">
                        <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
                        <div>
                          <p className="font-semibold text-destructive">
                            Observación de {activity.reviewedBy}:
                          </p>
                          <p className="mt-0.5 text-foreground">{activity.reviewNote}</p>
                        </div>
                      </div>
                    )}

                    {/* Info de ejecución cuando está en revisión o aprobada */}
                    {(isInReview || isApproved) && activity.completedBy && (
                      <div className="rounded-lg border border-border bg-secondary/20 p-2.5 text-xs text-muted-foreground">
                        <p>
                          Realizada por{' '}
                          <strong className="font-medium text-foreground">{activity.completedBy}</strong>
                          {activity.completedAt && ` (${formatDateTime(activity.completedAt)})`}
                          {activity.completionNote && `: "${activity.completionNote}"`}
                        </p>
                        {isApproved && activity.reviewedBy && (
                          <p className="mt-1 flex items-center gap-1">
                            <ShieldCheck className="size-3.5 text-primary" aria-hidden="true" />
                            Aprobada por{' '}
                            <strong className="font-medium text-foreground">{activity.reviewedBy}</strong>
                            {activity.reviewedAt && ` (${formatDateTime(activity.reviewedAt)})`}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Controles de acción según estado y rol */}
                    {(isPending || isRejected) && (
                      <div className="pt-1">
                        {activeNoteId === activity.id ? (
                          <div className="space-y-2 rounded-lg border border-border p-3">
                            <Label htmlFor={`note-${activity.id}`} className="text-xs">
                              Nota de evidencia o comentario (opcional)
                            </Label>
                            <Input
                              id={`note-${activity.id}`}
                              value={noteText}
                              onChange={(e) => setNoteText(e.target.value)}
                              placeholder="Ej. Temperatura verificada en 3.5 °C..."
                            />
                            <div className="flex flex-wrap gap-2">
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setActiveNoteId(null)
                                  setNoteText('')
                                }}
                              >
                                Cancelar
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                onClick={() => {
                                  onSubmitForReview(activity.id, noteText)
                                  setActiveNoteId(null)
                                  setNoteText('')
                                }}
                              >
                                Enviar a revisión
                              </Button>
                              {isSupervisor && (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="secondary"
                                  onClick={() => {
                                    onApprove(activity.id, noteText)
                                    setActiveNoteId(null)
                                    setNoteText('')
                                  }}
                                >
                                  Completar y aprobar
                                </Button>
                              )}
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-wrap gap-2">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setActiveNoteId(activity.id)
                                setNoteText('')
                              }}
                            >
                              Reportar realizada
                            </Button>
                            {isSupervisor && (
                              <Button
                                type="button"
                                size="sm"
                                onClick={() => onApprove(activity.id)}
                              >
                                Completar y aprobar
                              </Button>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {isInReview && (
                      <div className="pt-1">
                        {isSupervisor ? (
                          rejectingId === activity.id ? (
                            <div className="space-y-2 rounded-lg border border-destructive/30 p-3">
                              <Label htmlFor={`reject-${activity.id}`} className="text-xs text-destructive">
                                Motivo de devolución (obligatorio)
                              </Label>
                              <Textarea
                                id={`reject-${activity.id}`}
                                value={rejectReason}
                                onChange={(e) => setRejectReason(e.target.value)}
                                placeholder="Indica qué falta o qué debe corregirse..."
                                rows={2}
                              />
                              <div className="flex gap-2">
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    setRejectingId(null)
                                    setRejectReason('')
                                  }}
                                >
                                  Cancelar
                                </Button>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="destructive"
                                  disabled={!rejectReason.trim()}
                                  onClick={() => {
                                    onReject(activity.id, rejectReason)
                                    setRejectingId(null)
                                    setRejectReason('')
                                  }}
                                >
                                  Confirmar devolución
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex flex-wrap gap-2">
                              <Button
                                type="button"
                                size="sm"
                                className="gap-1.5"
                                onClick={() => onApprove(activity.id)}
                              >
                                <ShieldCheck className="size-4" aria-hidden="true" />
                                Aprobar actividad
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setRejectingId(activity.id)
                                  setRejectReason('')
                                }}
                              >
                                Devolver con observación
                              </Button>
                            </div>
                          )
                        ) : (
                          <p className="text-xs text-muted-foreground">
                            Esperando revisión de un supervisor.
                          </p>
                        )}
                      </div>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}