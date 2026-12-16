'use client'

import { useMemo, useState } from 'react'
import { PackageOpen, Search } from 'lucide-react'
import { type Order, getOrderTimeStatus, todayISO } from '@/lib/data'
import type { NewOrderInput } from '@/hooks/use-app-data'
import { OrderCard } from '@/components/order-card'
import { NewOrderForm } from '@/components/new-order-form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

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

type OrderFilter = 'all' | 'today' | 'urgent' | 'ready' | 'validation'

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
  const [filter, setFilter] = useState<OrderFilter>('all')
  const [search, setSearch] = useState('')

  const active = useMemo(() => {
    return orders
      .filter((o) => o.status !== 'delivered' && o.status !== 'cancelled')
      .sort((a, b) => {
        // 1. Primero los que requieren validación urgente
        const aVal = a.status !== 'pending' ? 0 : 1
        const bVal = b.status !== 'pending' ? 0 : 1
        if (aVal !== bVal) return aVal - bVal

        // 2. Orden cronológico por fecha y hora de entrega
        const dueA = `${a.dueDate}T${a.dueTime || '23:59'}`
        const dueB = `${b.dueDate}T${b.dueTime || '23:59'}`
        return dueA.localeCompare(dueB)
      })
  }, [orders])

  const counts = useMemo(() => {
    return {
      all: active.length,
      today: active.filter((o) => o.dueDate === todayISO).length,
      urgent: active.filter((o) => {
        const ts = getOrderTimeStatus(o.dueDate, o.dueTime)
        return (
          o.priority === 'urgent' ||
          o.priority === 'event' ||
          ts === 'overdue' ||
          ts === 'soon'
        )
      }).length,
      ready: active.filter(
        (o) => o.status === 'pending' && o.items.every((it) => it.reserved),
      ).length,
      validation: active.filter((o) => o.status !== 'pending').length,
    }
  }, [active])

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase()
    return active.filter((order) => {
      if (filter === 'today' && order.dueDate !== todayISO) return false
      if (filter === 'urgent') {
        const ts = getOrderTimeStatus(order.dueDate, order.dueTime)
        const isUrgent =
          order.priority === 'urgent' ||
          order.priority === 'event' ||
          ts === 'overdue' ||
          ts === 'soon'
        if (!isUrgent) return false
      }
      if (
        filter === 'ready' &&
        !(order.status === 'pending' && order.items.every((it) => it.reserved))
      ) {
        return false
      }
      if (filter === 'validation' && order.status === 'pending') return false

      if (!q) return true
      const matchCode = order.code.toLowerCase().includes(q)
      const matchClient = order.client.toLowerCase().includes(q)
      const matchItem = order.items.some((it) => it.name.toLowerCase().includes(q))
      return matchCode || matchClient || matchItem
    })
  }, [active, filter, search])

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Pedidos por preparar</h2>
          <p className="text-sm text-muted-foreground">
            {active.length === 0
              ? 'No hay pedidos activos.'
              : `Mostrando ${filteredOrders.length} de ${active.length} pedido${
                  active.length === 1 ? '' : 's'
                } activo${active.length === 1 ? '' : 's'}`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {active.length > 0 && (
            <div className="relative w-full sm:w-64">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar cliente, código o flor..."
                className="pl-9"
              />
            </div>
          )}
          <NewOrderForm onCreate={onCreate} />
        </div>
      </div>

      {active.length > 0 && (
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
            variant={filter === 'today' ? 'default' : 'outline'}
            onClick={() => setFilter('today')}
          >
            Para hoy ({counts.today})
          </Button>
          <Button
            type="button"
            size="sm"
            variant={filter === 'urgent' ? 'default' : 'outline'}
            onClick={() => setFilter('urgent')}
          >
            Urgentes / Próximos ({counts.urgent})
          </Button>
          <Button
            type="button"
            size="sm"
            variant={filter === 'ready' ? 'default' : 'outline'}
            onClick={() => setFilter('ready')}
          >
            Listos ({counts.ready})
          </Button>
          {counts.validation > 0 && (
            <Button
              type="button"
              size="sm"
              variant={filter === 'validation' ? 'default' : 'outline'}
              onClick={() => setFilter('validation')}
            >
              Por validar ({counts.validation})
            </Button>
          )}
        </div>
      )}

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
      ) : filteredOrders.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border py-12 text-center">
          <p className="font-medium text-foreground">Sin coincidencias</p>
          <p className="mt-1 text-sm text-muted-foreground">
            No hay pedidos que coincidan con el filtro o búsqueda actual.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {filteredOrders.map((order) => (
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