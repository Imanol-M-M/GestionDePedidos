'use client'

import { useCallback, useEffect, useState } from 'react'
import { type AppState, type Order, type OrderItem, seedState } from '@/lib/data'
import { Input } from '@base-ui/react'
import { title } from 'process'

const STORAGE_KEY = 'floraapp-state-v2'

function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`
}

export type NewOrderInput = {
  client: string
  address: string
  dueDate: string
  dueTime: string
  items: { name: string; quantity: number; unit: string }[]
}

export type NewActivityInput = {
  title : string
  detail : string
  date : string
  time : string
  priority : "low" | "medium" | "high"
}

export function useAppData() {
  const [state, setState] = useState<AppState>(seedState)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) setState(JSON.parse(raw) as AppState)
    } catch {
      // ignora datos corruptos y usa la semilla
    }
    setLoaded(true)
  }, [])

  useEffect(() => {
    if (!loaded) return
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state, loaded])

  const toggleActivity = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      activities: prev.activities.map((a) =>
        a.id === id ? { ...a, done: !a.done } : a,
      ),
    }))
  }, [])

  const addActivity = useCallback((input: NewActivityInput) => {
  const activity = {
    id: uid('activity'),
    title: input.title.trim(),
    detail: input.detail.trim(),
    date: input.date,
    time: input.time,
    priority: input.priority,
    done: false,
  }

  setState((prev) => ({
    ...prev,
    activities: [...prev.activities, activity],
  }))
}, [])

  const setItemReserved = useCallback((orderId: string, itemId: string, reserved: boolean) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id !== orderId
          ? o
          : {
              ...o,
              items: o.items.map((it) =>
                it.id === itemId
                  ? { ...it, reserved, reason: reserved ? '' : it.reason }
                  : it,
              ),
            },
      ),
    }))
  }, [])

  const setItemReason = useCallback((orderId: string, itemId: string, reason: string) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id !== orderId
          ? o
          : {
              ...o,
              items: o.items.map((it) => (it.id === itemId ? { ...it, reason } : it)),
            },
      ),
    }))
  }, [])

  const addOrder = useCallback((input: NewOrderInput, createdBy: string) => {
    setState((prev) => {
      const maxCode = prev.orders.reduce((max, o) => {
        const n = Number.parseInt(o.code.replace(/\D/g, ''), 10)
        return Number.isNaN(n) ? max : Math.max(max, n)
      }, 1044)
      const items: OrderItem[] = input.items.map((it) => ({
        id: uid('it'),
        name: it.name.trim(),
        quantity: it.quantity,
        unit: it.unit,
        reserved: false,
        reason: '',
      }))
      const order: Order = {
        id: uid('o'),
        code: `PED-${maxCode + 1}`,
        client: input.client.trim(),
        address: input.address.trim(),
        dueDate: input.dueDate,
        dueTime: input.dueTime,
        status: 'pending',
        partial: false,
        createdBy,
        items,
      }
      return { ...prev, orders: [order, ...prev.orders] }
    })
  }, [])

  /**
   * Registra la entrega de un pedido.
   * - Si todos los productos están apartados, se marca como entregado directamente.
   * - Si falta algún producto, pasa a "pendiente de validación" por otro usuario.
   */
  const submitDelivery = useCallback((orderId: string, user: string) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => {
        if (o.id !== orderId) return o
        const complete = o.items.every((it) => it.reserved)
        if (complete) {
          return {
            ...o,
            status: 'delivered' as const,
            partial: false,
            deliveredBy: user,
            deliveredAt: new Date().toISOString(),
          }
        }
        return {
          ...o,
          status: 'pending_validation' as const,
          partial: true,
          deliveredBy: user,
          requestedBy: user,
        }
      }),
    }))
  }, [])

  /** Otro usuario (distinto al que solicitó) valida la entrega parcial. */
  const validateDelivery = useCallback((orderId: string, validator: string) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId && o.status === 'pending_validation'
          ? {
              ...o,
              status: 'delivered' as const,
              validatedBy: validator,
              validatedAt: new Date().toISOString(),
              deliveredAt: new Date().toISOString(),
            }
          : o,
      ),
    }))
  }, [])

  /** Rechaza la validación y regresa el pedido a preparación. */
  const rejectDelivery = useCallback((orderId: string) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId && o.status === 'pending_validation'
          ? {
              ...o,
              status: 'pending' as const,
              partial: false,
              deliveredBy: undefined,
              requestedBy: undefined,
            }
          : o,
      ),
    }))
  }, [])

  /** Solicita la cancelación de un pedido con justificación. Requiere validación de otro usuario. */
  const requestCancellation = useCallback((orderId: string, reason: string, user: string) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId && (o.status === 'pending' || o.status === 'pending_validation')
          ? {
              ...o,
              status: 'pending_cancellation' as const,
              cancelReason: reason.trim(),
              cancelRequestedBy: user,
            }
          : o,
      ),
    }))
  }, [])

 /** Otro usuario (distinto al que solicitó) valida la cancelación. */
const validateCancellation = useCallback(
  (orderId: string, validator: string) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId &&
        o.status === 'pending_cancellation' &&
        o.cancelRequestedBy !== validator
          ? {
              ...o,
              status: 'cancelled' as const,
              cancelledBy: validator,
              cancelledAt: new Date().toISOString(),
            }
          : o,
      ),
    }))
  },
  [],
)
  /** Rechaza la cancelación y regresa el pedido a preparación. */
  const rejectCancellation = useCallback((orderId: string) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId && o.status === 'pending_cancellation'
          ? {
              ...o,
              status: 'pending' as const,
              cancelReason: undefined,
              cancelRequestedBy: undefined,
            }
          : o,
      ),
    }))
  }, [])

  const resetData = useCallback(() => setState(seedState), [])

  return {
    state,
    loaded,
    toggleActivity,
    addActivity,
    setItemReserved,
    setItemReason,
    addOrder,
    submitDelivery,
    validateDelivery,
    rejectDelivery,
    requestCancellation,
    validateCancellation,
    rejectCancellation,
    resetData,
  }
}
