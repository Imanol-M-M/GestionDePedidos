'use client'

import { useMemo, useState } from 'react'
import {
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  MapPin,
  Package,
  Search,
  ShieldCheck,
  TriangleAlert,
  UserCheck,
  XCircle,
} from 'lucide-react'
import { type Order, formatDateTime, formatDueDate } from '@/lib/data'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'

type Props = {
  orders: Order[]
}

type HistoryFilter = 'all' | 'complete' | 'partial' | 'cancelled'

export function HistoryPanel({ orders }: Props) {
  const [filter, setFilter] = useState<HistoryFilter>('all')
  const [search, setSearch] = useState('')

  const allFinished = useMemo(() => {
    return orders
      .filter((o) => o.status === 'delivered' || o.status === 'cancelled')
      .sort((a, b) => {
        const dateA = a.status === 'cancelled' ? (a.cancelledAt ?? '') : (a.deliveredAt ?? '')
        const dateB = b.status === 'cancelled' ? (b.cancelledAt ?? '') : (b.deliveredAt ?? '')
        return dateB.localeCompare(dateA)
      })
  }, [orders])

  const counts = useMemo(() => {
    return {
      all: allFinished.length,
      complete: allFinished.filter((o) => o.status === 'delivered' && !o.partial).length,
      partial: allFinished.filter((o) => o.status === 'delivered' && o.partial).length,
      cancelled: allFinished.filter((o) => o.status === 'cancelled').length,
    }
  }, [allFinished])

  const filteredHistory = useMemo(() => {
    const q = search.trim().toLowerCase()
    return allFinished.filter((order) => {
      if (filter === 'complete' && !(order.status === 'delivered' && !order.partial)) return false
      if (filter === 'partial' && !(order.status === 'delivered' && order.partial)) return false
      if (filter === 'cancelled' && order.status !== 'cancelled') return false

      if (!q) return true
      const matchCode = order.code.toLowerCase().includes(q)
      const matchClient = order.client.toLowerCase().includes(q)
      const matchPeople = [
        order.createdBy,
        order.deliveredBy,
        order.validatedBy,
        order.cancelRequestedBy,
        order.cancelledBy,
      ]
        .filter(Boolean)
        .some((person) => person!.toLowerCase().includes(q))

      return matchCode || matchClient || matchPeople
    })
  }, [allFinished, filter, search])

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Historial de pedidos</h2>
          <p className="text-sm text-muted-foreground">
            {allFinished.length === 0
              ? 'Aún no hay pedidos entregados o cancelados.'
              : `Mostrando ${filteredHistory.length} de ${allFinished.length} registro${
                  allFinished.length === 1 ? '' : 's'
                }`}
          </p>
        </div>

        {allFinished.length > 0 && (
          <div className="relative w-full sm:w-72">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar código, cliente o usuario..."
              className="pl-9"
            />
          </div>
        )}
      </div>

      {allFinished.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant={filter === 'all' ? 'default' : 'outline'}
            onClick={() => setFilter('all')}
          >
            Todos ({counts.all})
          </Button>
          <Button
            type="button"
            size="sm"
            variant={filter === 'complete' ? 'default' : 'outline'}
            onClick={() => setFilter('complete')}
          >
            Completos ({counts.complete})
          </Button>
          <Button
            type="button"
            size="sm"
            variant={filter === 'partial' ? 'default' : 'outline'}
            onClick={() => setFilter('partial')}
          >
            Parciales ({counts.partial})
          </Button>
          <Button
            type="button"
            size="sm"
            variant={filter === 'cancelled' ? 'default' : 'outline'}
            onClick={() => setFilter('cancelled')}
          >
            Cancelados ({counts.cancelled})
          </Button>
        </div>
      )}

      {allFinished.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border py-16 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-secondary">
            <ClipboardCheck className="size-6 text-muted-foreground" aria-hidden="true" />
          </div>
          <div>
            <p className="font-medium text-foreground">Sin historial registrado</p>
            <p className="text-sm text-muted-foreground">
              Los pedidos entregados o cancelados aparecerán aquí.
            </p>
          </div>
        </div>
      ) : filteredHistory.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border py-12 text-center">
          <p className="font-medium text-foreground">Sin coincidencias</p>
          <p className="mt-1 text-sm text-muted-foreground">
            No se encontraron pedidos con los filtros actuales.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {filteredHistory.map((order) => {
            const isCancelled = order.status === 'cancelled'
            const missing = isCancelled ? [] : order.items.filter((it) => !it.reserved)
            const finalDate = isCancelled ? order.cancelledAt : order.deliveredAt

            return (
              <Card key={order.id} className="overflow-hidden">
                <CardHeader className="gap-2 border-b border-border bg-secondary/50">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-medium text-primary">
                          {order.code}
                        </span>
                        {isCancelled ? (
                          <Badge variant="destructive" className="gap-1">
                            <XCircle className="size-3" aria-hidden="true" />
                            Cancelado
                          </Badge>
                        ) : order.partial ? (
                          <Badge className="gap-1 bg-amber-500 text-white">
                            <TriangleAlert className="size-3" aria-hidden="true" />
                            Entrega parcial
                          </Badge>
                        ) : (
                          <Badge className="gap-1 bg-primary text-primary-foreground">
                            <CheckCircle2 className="size-3" aria-hidden="true" />
                            Completo
                          </Badge>
                        )}
                      </div>
                      <h3 className="mt-1 truncate text-base font-semibold text-foreground">
                        {order.client}
                      </h3>
                      <p className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                        {order.address || 'Sin dirección'}
                      </p>
                    </div>

                    <div className="shrink-0 text-right text-xs">
                      {finalDate && (
                        <p className="font-medium text-foreground">
                          {isCancelled ? 'Cancelado: ' : 'Entregado: '}
                          {formatDateTime(finalDate)}
                        </p>
                      )}
                      <p className="mt-0.5 inline-flex items-center gap-1 text-muted-foreground">
                        <CalendarClock className="size-3" aria-hidden="true" />
                        Prog: {formatDueDate(order.dueDate, order.dueTime)}
                      </p>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-3 p-4 text-sm">
                  {/* Bloque de auditoría y responsables */}
                  <div className="rounded-lg border border-border bg-secondary/20 p-2.5 text-xs">
                    <div className="grid gap-1.5 sm:grid-cols-2">
                      <div className="flex items-center gap-1.5 text-muted-foreground">
                        <UserCheck className="size-3.5 shrink-0 text-foreground" aria-hidden="true" />
                        <span>
                          Registró:{' '}
                          <strong className="font-medium text-foreground">
                            {order.createdBy ?? 'Sistema'}
                          </strong>
                        </span>
                      </div>

                      {isCancelled ? (
                        <>
                          <div className="text-muted-foreground">
                            Solicitó baja:{' '}
                            <strong className="font-medium text-foreground">
                              {order.cancelRequestedBy ?? 'Sin registro'}
                            </strong>
                            {order.cancelRequestedAt && (
                              <span className="ml-1 text-[11px]">
                                ({formatDateTime(order.cancelRequestedAt)})
                              </span>
                            )}
                          </div>
                          {order.cancelledBy && (
                            <div className="flex items-center gap-1.5 text-muted-foreground sm:col-span-2">
                              <ShieldCheck
                                className="size-3.5 shrink-0 text-primary"
                                aria-hidden="true"
                              />
                              <span>
                                Validó cancelación:{' '}
                                <strong className="font-medium text-foreground">
                                  {order.cancelledBy}
                                </strong>
                              </span>
                            </div>
                          )}
                        </>
                      ) : (
                        <>
                          <div className="text-muted-foreground">
                            Entregó:{' '}
                            <strong className="font-medium text-foreground">
                              {order.deliveredBy ?? 'Sin registro'}
                            </strong>
                          </div>
                          {order.validatedBy && (
                            <div className="flex items-center gap-1.5 text-muted-foreground sm:col-span-2">
                              <ShieldCheck
                                className="size-3.5 shrink-0 text-primary"
                                aria-hidden="true"
                              />
                              <span>
                                Validó parcial:{' '}
                                <strong className="font-medium text-foreground">
                                  {order.validatedBy}
                                </strong>
                                {order.validatedAt && (
                                  <span className="ml-1 text-[11px]">
                                    ({formatDateTime(order.validatedAt)})
                                  </span>
                                )}
                              </span>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>

                  {isCancelled && (
                    <div className="rounded-lg bg-destructive/10 p-3">
                      <p className="text-xs font-semibold text-destructive">
                        Motivo de cancelación
                      </p>
                      <p className="mt-1 text-sm text-foreground">
                        {order.cancelReason || 'Sin justificación registrada'}
                      </p>
                    </div>
                  )}

                  {/* Listado de productos */}
                  <ul className="space-y-1">
                    {order.items.map((it) => (
                      <li key={it.id} className="flex items-center gap-2 text-sm">
                        {isCancelled ? (
                          <Package className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                        ) : it.reserved ? (
                          <CheckCircle2 className="size-4 shrink-0 text-primary" aria-hidden="true" />
                        ) : (
                          <TriangleAlert className="size-4 shrink-0 text-amber-500" aria-hidden="true" />
                        )}
                        <span
                          className={
                            isCancelled
                              ? 'text-muted-foreground'
                              : it.reserved
                                ? 'text-foreground'
                                : 'text-muted-foreground'
                          }
                        >
                          {it.name} · {it.quantity} {it.unit}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {missing.length > 0 && (
                    <div className="space-y-2 rounded-lg bg-amber-50 p-3">
                      <p className="text-xs font-semibold text-amber-800">
                        Productos no entregados
                      </p>
                      <ul className="space-y-1.5">
                        {missing.map((it) => (
                          <li key={it.id} className="text-xs text-amber-800">
                            <span className="font-medium">{it.name}:</span>{' '}
                            {it.reason || 'Sin justificación'}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}