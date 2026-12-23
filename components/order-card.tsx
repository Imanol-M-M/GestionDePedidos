'use client'

import { useState } from 'react'
import {
  CheckCircle2,
  Clock,
  Flame,
  MapPin,
  PackageCheck,
  Phone,
  ShieldCheck,
  Sparkles,
  StickyNote,
  Store,
  TriangleAlert,
  Truck,
} from 'lucide-react'
import { type Order, formatDueDate, getOrderTimeStatus } from '@/lib/data'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import {MessageCircle} from "lucide-react"

type Props = {
  order: Order
  currentUser: string
  onToggleReserved: (orderId: string, itemId: string, reserved: boolean) => void
  onReasonChange: (orderId: string, itemId: string, reason: string) => void
  onSubmitDelivery: (orderId: string) => void
  onValidate: (orderId: string) => void
  onReject: (orderId: string) => void
  onRequestCancellation: (orderId: string, reason: string) => void
  onValidateCancellation: (orderId: string) => void
  onRejectCancellation: (orderId: string) => void
}

export function OrderCard({
  order,
  currentUser,
  onToggleReserved,
  onReasonChange,
  onSubmitDelivery,
  onValidate,
  onReject,
  onRequestCancellation,
  onValidateCancellation,
  onRejectCancellation,
}: Props) {
  const [showCancelForm, setShowCancelForm] = useState(false)
  const [cancelReason, setCancelReason] = useState('')

  const reservedCount = order.items.filter((it) => it.reserved).length
  const total = order.items.length
  const complete = reservedCount === total
  const progress = Math.round((reservedCount / total) * 100)

  const awaitingValidation = order.status === 'pending_validation'
  const editable = order.status === 'pending'
  const awaitingCancellation = order.status === 'pending_cancellation'
  const canValidateCancellation = awaitingCancellation && order.cancelRequestedBy !== currentUser

  const missingItems = order.items.filter((it) => !it.reserved)
  const reasonsMissing = missingItems.some((it) => it.reason.trim().length === 0)
  const canValidate = awaitingValidation && order.requestedBy !== currentUser

  const timeStatus = getOrderTimeStatus(order.dueDate, order.dueTime)
  const isPickup = order.deliveryType === 'pickup'

  /*helper del enlace a WhatsApp   */
  const cleanPhone = order.phone?.replace(/\D/g, '') ?? ''
  const waPhone = cleanPhone.length === 10 ? `52${cleanPhone}` : cleanPhone
  const waText = encodeURIComponent(
    `Hola ${order.client}, le contactamos de Girasoles y Follajes de la Baja sobre su pedido ${order.code}.`,
  )
  const waUrl = waPhone ? `https://wa.me/${waPhone}?text=${waText}` : null

  return (
    <Card
      className={cn(
        'overflow-hidden',
        timeStatus === 'overdue' && editable && 'border-destructive/50',
      )}
    >
      <CardHeader className="gap-3 border-b border-border bg-secondary/50">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-mono text-xs font-medium text-primary">{order.code}</span>

              {/* Estado operativo */}
              {awaitingValidation ? (
                <Badge className="gap-1 bg-amber-500 text-white">
                  <ShieldCheck className="size-3" aria-hidden="true" />
                  Por validar
                </Badge>
              ) : awaitingCancellation ? (
                <Badge variant="destructive" className="gap-1">
                  Cancelación pendiente
                </Badge>
              ) : complete ? (
                <Badge className="gap-1 bg-primary text-primary-foreground">
                  <CheckCircle2 className="size-3" aria-hidden="true" />
                  Listo para entregar
                </Badge>
              ) : (
                <Badge variant="secondary" className="gap-1">
                  <PackageCheck className="size-3" aria-hidden="true" />
                  En preparación
                </Badge>
              )}

              {/* Prioridad del pedido */}
              {order.priority === 'event' && (
                <Badge className="gap-1 bg-purple-600 text-white">
                  <Sparkles className="size-3" aria-hidden="true" />
                  Evento
                </Badge>
              )}
              {order.priority === 'urgent' && (
                <Badge variant="destructive" className="gap-1">
                  <Flame className="size-3" aria-hidden="true" />
                  Urgente
                </Badge>
              )}

              {/* Semáforo de tiempo */}
              {timeStatus === 'overdue' && (
                <Badge variant="destructive" className="gap-1">
                  <Clock className="size-3" aria-hidden="true" />
                  Vencido
                </Badge>
              )}
              {timeStatus === 'soon' && (
                <Badge className="gap-1 bg-amber-500 text-white">
                  <Clock className="size-3" aria-hidden="true" />
                  Sale pronto
                </Badge>
              )}
            </div>

            <h3 className="mt-1.5 truncate text-base font-semibold text-foreground">
              {order.client}
            </h3>

            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                {isPickup ? (
                  <>
                    <Store className="size-3.5 text-primary" aria-hidden="true" />
                    <span className="font-medium text-foreground">Recoge en bodega</span>
                  </>
                ) : (
                  <>
                    <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                    {order.address || 'Sin dirección'}
                  </>
                )}
              </span>

              <span
                className={cn(
                  'inline-flex items-center gap-1',
                  timeStatus === 'overdue' && 'font-semibold text-destructive',
                  timeStatus === 'soon' && 'font-semibold text-amber-700',
                )}
              >
                <Clock className="size-3.5 shrink-0" aria-hidden="true" />
                {formatDueDate(order.dueDate, order.dueTime)}
              </span>

              {order.phone && (
                <div className="inline-flex flex-wrap items-center gap-3">
                  <a
                    href={`tel:${cleanPhone}`}
                    className="inline-flex items-center gap-1 text-primary underline-offset-2 hover:underline"
                  >
                    <Phone className="size-3.5 shrink-0" aria-hidden="true" />
                    {order.phone}
                  </a>
                  {waUrl && (
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-emerald-700 underline-offset-2 hover:underline"
                    >
                      <MessageCircle className="size-3.5 shrink-0" aria-hidden="true" />
                      WhatsApp
                    </a>
                  )}
                </div>
              )}

            {order.notes && (
              <div className="mt-2 flex items-start gap-1.5 rounded-md border border-border bg-background/80 px-2.5 py-1.5 text-xs text-foreground">
                <StickyNote className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
                <span>{order.notes}</span>
              </div>
            )}
          </div>
        </div>

          <div className="shrink-0 text-right">
            <p className="text-sm font-semibold text-foreground">
              {reservedCount}/{total}
            </p>
            <p className="text-xs text-muted-foreground">apartados</p>
          </div>
        </div>

        <div
          className="h-1.5 w-full overflow-hidden rounded-full bg-border"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Progreso del pedido ${order.code}`}
        >
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {awaitingValidation && (
          <div className="flex items-start gap-2 border-b border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
            <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <p>
              Entrega parcial registrada por{' '}
              <span className="font-semibold">{order.requestedBy}</span>. Debe validarla otro usuario
              antes de cerrarse.
            </p>
          </div>
        )}

        {awaitingCancellation && (
          <div className="border-b border-border bg-destructive/10 p-3">
            <p className="text-sm font-semibold text-destructive">
              Cancelación pendiente de validación
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Solicitada por {order.cancelRequestedBy}
            </p>
            <p className="mt-2 text-sm text-foreground">Motivo: {order.cancelReason}</p>
          </div>
        )}

        <ul className="divide-y divide-border">
          {order.items.map((item) => {
            const missingReason = !item.reserved && item.reason.trim().length === 0
            return (
              <li key={item.id} className="p-4">
                <div className="flex items-start gap-3">
                  <Checkbox
                    id={`${item.id}-reserved`}
                    checked={item.reserved}
                    disabled={!editable}
                    onCheckedChange={(checked) =>
                      onToggleReserved(order.id, item.id, checked === true)
                    }
                    className="mt-0.5"
                  />
                  <div className="min-w-0 flex-1">
                    <Label
                      htmlFor={`${item.id}-reserved`}
                      className={cn(
                        'text-sm font-medium',
                        editable && 'cursor-pointer',
                        item.reserved && 'text-muted-foreground line-through',
                      )}
                    >
                      {item.name}
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      {item.quantity} {item.unit}
                    </p>

                    {!item.reserved && (
                      <div className="mt-3 space-y-1.5">
                        <Label
                          htmlFor={`${item.id}-reason`}
                          className="flex items-center gap-1.5 text-xs font-medium text-foreground"
                        >
                          <TriangleAlert className="size-3.5 text-destructive" aria-hidden="true" />
                          ¿Por qué no se apartó este producto?
                        </Label>
                        {editable ? (
                          <Textarea
                            id={`${item.id}-reason`}
                            value={item.reason}
                            onChange={(e) => onReasonChange(order.id, item.id, e.target.value)}
                            placeholder="Ej. Sin existencias en cámara, producto en mal estado, pendiente de recibir..."
                            rows={2}
                            aria-invalid={missingReason}
                            className={cn(
                              'resize-none text-sm',
                              missingReason && 'border-destructive focus-visible:ring-destructive/40',
                            )}
                          />
                        ) : (
                          <p className="rounded-md bg-muted px-3 py-2 text-sm text-foreground">
                            {item.reason || 'Sin justificación'}
                          </p>
                        )}
                        {editable && missingReason && (
                          <p className="text-xs text-destructive">
                            Debes justificar por qué no se apartó el producto.
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {item.reserved && (
                    <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      </CardContent>

      <CardFooter className="flex-col items-stretch gap-2 border-t border-border bg-secondary/30 p-4">
        {editable && (
          <>
            <Button
              onClick={() => onSubmitDelivery(order.id)}
              disabled={!complete && reasonsMissing}
              className="w-full gap-2"
              variant={complete ? 'default' : 'secondary'}
            >
              <Truck className="size-4" aria-hidden="true" />
              {complete
                ? isPickup
                  ? 'Entregar en bodega (completo)'
                  : 'Entregar pedido completo'
                : 'Entregar parcialmente'}
            </Button>

            {!showCancelForm && (
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => setShowCancelForm(true)}
              >
                Cancelar pedido
              </Button>
            )}

            {showCancelForm && (
              <div className="space-y-2 rounded-lg border border-border bg-background p-3">
                <Label htmlFor={`cancel-${order.id}`}>Motivo de cancelación</Label>

                <Textarea
                  id={`cancel-${order.id}`}
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="Escribe por qué se solicita cancelar este pedido..."
                  rows={3}
                />

                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      setShowCancelForm(false)
                      setCancelReason('')
                    }}
                  >
                    Volver
                  </Button>

                  <Button
                    type="button"
                    className="flex-1"
                    disabled={!cancelReason.trim()}
                    onClick={() => {
                      onRequestCancellation(order.id, cancelReason)
                      setCancelReason('')
                      setShowCancelForm(false)
                    }}
                  >
                    Solicitar cancelación
                  </Button>
                </div>
              </div>
            )}

            {!complete && (
              <p className="text-center text-xs text-muted-foreground">
                {reasonsMissing
                  ? 'Justifica los productos faltantes para poder entregar parcialmente.'
                  : 'Se enviará a validación de otro usuario antes de cerrarse.'}
              </p>
            )}
          </>
        )}

        {awaitingValidation && (
          <>
            <div className="flex gap-2">
              <Button
                onClick={() => onValidate(order.id)}
                disabled={!canValidate}
                className="flex-1 gap-2"
              >
                <ShieldCheck className="size-4" aria-hidden="true" />
                Validar entrega
              </Button>
              <Button onClick={() => onReject(order.id)} variant="outline" className="flex-1">
                Rechazar
              </Button>
            </div>
            {!canValidate && (
              <p className="text-center text-xs text-muted-foreground">
                No puedes validar tu propia entrega. Pide a otro usuario que inicie sesión y la valide.
              </p>
            )}
          </>
        )}

        {awaitingCancellation && (
          <>
            <div className="flex gap-2">
              <Button
                type="button"
                onClick={() => onValidateCancellation(order.id)}
                disabled={!canValidateCancellation}
                className="flex-1"
              >
                Validar cancelación
              </Button>

              <Button
                type="button"
                onClick={() => onRejectCancellation(order.id)}
                variant="outline"
                className="flex-1"
              >
                Rechazar
              </Button>
            </div>

            {!canValidateCancellation && (
              <p className="text-center text-xs text-muted-foreground">
                No puedes validar tu propia cancelación. Pide a otro usuario que inicie sesión y la valide.
              </p>
            )}
          </>
        )}
      </CardFooter>
    </Card>
  )
}