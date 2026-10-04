'use client'

import { CheckCircle2, ClipboardCheck, MapPin, ShieldCheck, TriangleAlert, XCircle, } from 'lucide-react'
import { type Order, formatDateTime } from '@/lib/data'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader } from '@/components/ui/card'

type Props = {
  orders: Order[]
}

export function HistoryPanel({ orders }: Props) {
  const history = orders
  .filter(
    (o) =>
      o.status === 'delivered' ||
      o.status === 'cancelled'
  )
  .sort((a, b) => {
    const dateA =
      a.status === 'cancelled'
        ? a.cancelledAt ?? ''
        : a.deliveredAt ?? ''

    const dateB =
      b.status === 'cancelled'
        ? b.cancelledAt ?? ''
        : b.deliveredAt ?? ''

    return dateB.localeCompare(dateA)
  })

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-foreground">Historial de pedidos</h2>
        <p className="text-sm text-muted-foreground">
          {history.length === 0
            ? 'Aún no hay pedidos entregados o cancelados.'
            : `Registro de ${history.length} pedido${history.length === 1 ? '' : 's'} finalizado${
              history.length === 1 ? '' : 's'
              }`}
        </p>
      </div>

      {history.length === 0 ? (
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
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
         {history.map((order) => {
            const isCancelled = order.status === 'cancelled'

            const missing = isCancelled
              ? []
              : order.items.filter((it) => !it.reserved)

            return (
              <Card key={order.id} className="overflow-hidden">
                <CardHeader className="gap-2 border-b border-border bg-secondary/50">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-medium text-primary">{order.code}</span>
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
                        <MapPin className="size-3.5" aria-hidden="true" />
                        {order.address || 'Sin dirección'}
                      </p>
                    </div>
                   {(isCancelled ? order.cancelledAt : order.deliveredAt) && (
                      <span className="shrink-0 text-right text-xs text-muted-foreground">
                        {formatDateTime(
                          isCancelled
                            ? order.cancelledAt!
                            : order.deliveredAt!
                        )}
                      </span>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="space-y-3 p-4 text-sm">
                 {isCancelled ? (
                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs">
                      <span className="text-muted-foreground">
                        Solicitó cancelación:{' '}
                        <span className="font-medium text-foreground">
                          {order.cancelRequestedBy ?? 'Sin registro'}
                        </span>
                      </span>

                      {order.cancelledBy && (
                        <span className="inline-flex items-center gap-1 text-muted-foreground">
                          <ShieldCheck
                            className="size-3.5 text-primary"
                            aria-hidden="true"
                          />
                          Validó:{' '}
                          <span className="font-medium text-foreground">
                            {order.cancelledBy}
                          </span>
                        </span>
                      )}
                    </div>

                    <div className="rounded-lg bg-destructive/10 p-3">
                      <p className="text-xs font-semibold text-destructive">
                        Motivo de cancelación
                      </p>

                      <p className="mt-1 text-sm text-foreground">
                        {order.cancelReason || 'Sin justificación registrada'}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs">
                    <span className="text-muted-foreground">
                      Entregó:{' '}
                      <span className="font-medium text-foreground">
                        {order.deliveredBy}
                      </span>
                    </span>

                    {order.validatedBy && (
                      <span className="inline-flex items-center gap-1 text-muted-foreground">
                        <ShieldCheck
                          className="size-3.5 text-primary"
                          aria-hidden="true"
                        />
                        Validó:{' '}
                        <span className="font-medium text-foreground">
                          {order.validatedBy}
                        </span>
                      </span>
                    )}
                  </div>
                )}

                  <ul className="space-y-1">
                    {order.items.map((it) => (
                      <li key={it.id} className="flex items-center gap-2 text-sm">
                        {it.reserved ? (
                          <CheckCircle2 className="size-4 shrink-0 text-primary" aria-hidden="true" />
                        ) : (
                          <TriangleAlert className="size-4 shrink-0 text-amber-500" aria-hidden="true" />
                        )}
                        <span className={it.reserved ? 'text-foreground' : 'text-muted-foreground'}>
                          {it.name} · {it.quantity} {it.unit}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {missing.length > 0 && (
                    <div className="space-y-2 rounded-lg bg-amber-50 p-3">
                      <p className="text-xs font-semibold text-amber-800">Productos no entregados</p>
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
