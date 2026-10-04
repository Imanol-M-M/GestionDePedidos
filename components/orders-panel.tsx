'use client'

import { PackageOpen } from 'lucide-react'
import type { Order } from '@/lib/data'
import type { NewOrderInput } from '@/hooks/use-app-data'
import { OrderCard } from '@/components/order-card'
import { NewOrderForm } from '@/components/new-order-form'

type Props = {
  orders: Order[]
  currentUser: string
  onToggleReserved: (orderId: string, itemId: string, reserved: boolean) => void
  onReasonChange: (orderId: string, itemId: string, reason: string) => void
  onSubmitDelivery: (orderId: string) => void
  onValidate: (orderId: string) => void
  onReject: (orderId: string) => void
  onCreate: (input: NewOrderInput) => void

  onRequestCancellation: (orderId: string, reason: string) => void
  onValidateCancellation: (orderId: string) => void
  onRejectCancellation: (orderId: string) => void
}

export function OrdersPanel({
  orders,
  currentUser,
  onToggleReserved,
  onReasonChange,
  onSubmitDelivery,
  onValidate,
  onReject,
  onCreate,
  onRequestCancellation,
  onValidateCancellation,
  onRejectCancellation,
}: Props) {
  const active = orders.filter((o) => o.status !== 'delivered' && o.status !== "cancelled")
  const toValidate = active.filter((o) => o.status === 'pending_validation').length

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Pedidos por preparar</h2>
          <p className="text-sm text-muted-foreground">
            {active.length === 0
              ? 'No hay pedidos activos.'
              : `${active.length} pedido${active.length === 1 ? '' : 's'} activo${
                  active.length === 1 ? '' : 's'
                }${toValidate > 0 ? ` · ${toValidate} por validar` : ''}`}
          </p>
        </div>
        <NewOrderForm onCreate={onCreate} />
      </div>

      {active.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border py-16 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-secondary">
            <PackageOpen className="size-6 text-muted-foreground" aria-hidden="true" />
          </div>
          <div>
            <p className="font-medium text-foreground">Sin pedidos activos</p>
            <p className="text-sm text-muted-foreground">
              Carga un nuevo pedido para comenzar a prepararlo.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {active.map((order) => (
           <OrderCard
              key={order.id}
              order={order}
              currentUser={currentUser}
              onToggleReserved={onToggleReserved}
              onReasonChange={onReasonChange}
              onSubmitDelivery={onSubmitDelivery}
              onValidate={onValidate}
              onReject={onReject}
              onRequestCancellation={onRequestCancellation}
              onValidateCancellation={onValidateCancellation}
              onRejectCancellation={onRejectCancellation}
            />
          ))}
        </div>
      )}
    </div>
  )
}
