'use client'
import { useState } from 'react'
import { CheckCircle2, Clock, ListChecks, Plus } from 'lucide-react'

import { todayISO } from '@/lib/data'
import type { Activity } from '@/lib/data'
import type { NewActivityInput } from '@/hooks/use-app-data'

import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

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
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

type Props = {
  activities: Activity[]
  onToggle: (id: string) => void
  onCreate: (input: NewActivityInput) => void
}

export function ActivitiesPanel({ activities, onToggle, onCreate }: Props) {
  const pending = activities.filter((activity) => !activity.done)
  const done = activities.filter((activity) => activity.done)
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [detail, setDetail] = useState('')
  const [date, setDate] = useState(todayISO)
  const [time, setTime] = useState('')
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium')

  const handleCreate = () => {
    if (!title.trim()) return

    onCreate({
      title: title.trim(),
      detail: detail.trim(),
      date,
      time,
      priority,
    } as NewActivityInput)

    // Limpiar formulario y cerrar el modal
    setTitle('')
    setDetail('')
    setDate(todayISO)
    setTime('')
    setPriority('medium')
    setOpen(false)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            Actividades del día
          </h2>
          <p className="text-sm text-muted-foreground">
            {done.length} de {activities.length} completadas
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={
                <Button type='button' className="gap-1.5">
                <Plus className='size-4' aria-hidden="true"/>
                  Nueva actividad
                </Button>} />

            {/* Todo el contenido del formulario debe ir DENTRO de DialogContent */}
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>Nueva Actividad</DialogTitle>
                <DialogDescription>
                  Complete los datos de la actividad que deseas programar.
                </DialogDescription>
              </DialogHeader>

              <div className="grid gap-4 py-2">
                <div className="space-y-1.5">
                  <Label htmlFor="activity-title">Título</Label>
                  <Input
                    id="activity-title"
                    placeholder="Ej. Revisar inventario"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="activity-detail">Descripción</Label>
                  <Textarea
                    id="activity-detail"
                    placeholder="Describe lo que se debe realizar..."
                    value={detail}
                    onChange={(e) => setDetail(e.target.value)}
                  />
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
                    <Label htmlFor="activity-time">Hora</Label>
                    <Input
                      id="activity-time"
                      type="time"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="activity-priority">Prioridad</Label>
                  <Select
                    value={priority}
                    onValueChange={(value) => {
                      if (
                        value === 'low' ||
                        value === 'medium' ||
                        value === 'high'
                      ) {
                        setPriority(value)
                      }
                    }}
                  >
                    <SelectTrigger id="activity-priority">
                      <SelectValue placeholder="Selecciona una prioridad" />
                    </SelectTrigger>

                    <SelectContent>
                      <SelectItem value="low">Baja</SelectItem>
                      <SelectItem value="medium">Media</SelectItem>
                      <SelectItem value="high">Alta</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setOpen(false)}
                >
                  Cancelar
                </Button>

                <Button type="button" onClick={handleCreate}>
                  Crear actividad
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Badge
            variant={pending.length > 0 ? 'secondary' : 'default'}
            className="gap-1.5"
          >
            {pending.length > 0 ? (
              <>
                <Clock className="size-3.5" aria-hidden="true" />
                {pending.length} pendiente{pending.length === 1 ? '' : 's'}
              </>
            ) : (
              <>
                <CheckCircle2 className="size-3.5" aria-hidden="true" />
                Todo completado
              </>
            )}
          </Badge>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          {activities.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
              <div className="flex size-12 items-center justify-center rounded-full bg-secondary">
                <ListChecks
                  className="size-6 text-muted-foreground"
                  aria-hidden="true"
                />
              </div>

              <div>
                <p className="font-medium text-foreground">
                  No hay actividades
                </p>
                <p className="text-sm text-muted-foreground">
                  No hay actividades programadas para hoy.
                </p>
              </div>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {activities.map((activity) => (
                <li
                  key={activity.id}
                  className={cn(
                    'flex items-start gap-3 p-4 transition-colors',
                    activity.done && 'bg-secondary/30',
                  )}
                >
                  <Checkbox
                    id={activity.id}
                    checked={activity.done}
                    onCheckedChange={() => onToggle(activity.id)}
                    className="mt-0.5"
                  />

                  <div className="min-w-0 flex-1">
                    <Label
                      htmlFor={activity.id}
                      className={cn(
                        'cursor-pointer text-sm font-medium',
                        activity.done &&
                          'text-muted-foreground line-through',
                      )}
                    >
                      {activity.title}
                    </Label>

                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {activity.detail}
                    </p>
                  </div>

                  <span
                    className={cn(
                      'inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium',
                      activity.done
                        ? 'bg-secondary text-secondary-foreground'
                        : 'bg-primary/10 text-primary',
                    )}
                  >
                    <Clock className="size-3" aria-hidden="true" />
                    {activity.time}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}