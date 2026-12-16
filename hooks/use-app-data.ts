'use client'

import { useCallback, useEffect, useState } from 'react'
import {
  type Activity,
  type AppState,
  type DeliveryType,
  type Order,
  type OrderItem,
  type OrderPriority,
  seedState,
} from '@/lib/data'

const STORAGE_KEY = 'floraapp-state-v4'

function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`
}

export type NewOrderInput = {
  client: string
  phone?: string
  deliveryType: DeliveryType
  address: string
  dueDate: string
  dueTime: string
  priority: OrderPriority
  notes?: string
  items: { name: string; quantity: number; unit: string }[]
}

export type NewActivityInput = {
  title: string
  detail: string
  date: string
  time: string
  priority: 'low' | 'medium' | 'high'
  assignedTo: string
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

  const addActivity = useCallback((input: NewActivityInput, createdBy: string) => {
    const activity: Activity = {
      id: uid('activity'),
      title: input.title.trim(),
      detail: input.detail.trim(),
      date: input.date,
      time: input.time,
      priority: input.priority,
      status: 'pending',
      assignedTo: input.assignedTo || 'Equipo',
      createdBy,
      createdAt: new Date().toISOString(),
    }

    setState((prev) => ({
      ...prev,
      activities: [activity, ...prev.activities],
    }))
  }, [])

  const submitActivityForReview = useCallback(
    (id: string, user: string, note?: string) => {
      setState((prev) => ({
        ...prev,
        activities: prev.activities.map((a) =>
          a.id === id && (a.status === 'pending' || a.status === 'rejected')
            ? {
                ...a,
                status: 'in_review' as const,
                completedBy: user,
                completedAt: new Date().toISOString(),
                completionNote: note?.trim() || undefined,
              }
            : a,
        ),
      }))
    },
    [],
  )

  const approveActivity = useCallback(
    (id: string, supervisor: string, note?: string) => {
      const now = new Date().toISOString()
      setState((prev) => ({
        ...prev,
        activities: prev.activities.map((a) =>
          a.id === id && a.status !== 'approved'
            ? {
                ...a,
                status: 'approved' as const,
                completedBy: a.completedBy ?? supervisor,
                completedAt: a.completedAt ?? now,
                reviewedBy: supervisor,
                reviewedAt: now,
                reviewNote: note?.trim() || undefined,
              }
            : a,
        ),
      }))
    },
    [],
  )

  const rejectActivity = useCallback(
    (id: string, supervisor: string, reason: string) => {
      if (!reason.trim()) return
      setState((prev) => ({
        ...prev,
        activities: prev.activities.map((a) =>
          a.id === id && a.status === 'in_review'
            ? {
                ...a,
                status: 'rejected' as const,
                reviewedBy: supervisor,
                reviewedAt: new Date().toISOString(),
                reviewNote: reason.trim(),
              }
            : a,
        ),
      }))
    },
    [],
  )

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
        phone: input.phone?.trim() || undefined,
        deliveryType: input.deliveryType,
        address: input.deliveryType === 'pickup' ? 'Recoge en bodega' : input.address.trim(),
        dueDate: input.dueDate,
        dueTime: input.dueTime,
        priority: input.priority,
        notes: input.notes?.trim() || undefined,
        status: 'pending',
        partial: false,
        createdBy,
        createdAt: new Date().toISOString(),
        items,
      }
      return { ...prev, orders: [order, ...prev.orders] }
    })
  }, [])

  const submitDelivery = useCallback((orderId: string, user: string) => {
    const now = new Date().toISOString()
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => {
        if (o.id !== orderId || o.status !== 'pending') return o
        const complete = o.items.every((it) => it.reserved)
        if (complete) {
          return {
            ...o,
            status: 'delivered' as const,
            partial: false,
            deliveredBy: user,
            deliveredAt: now,
          }
        }
        return {
          ...o,
          status: 'pending_validation' as const,
          partial: true,
          deliveredBy: user,
          requestedBy: user,
          requestedAt: now,
        }
      }),
    }))
  }, [])

  const validateDelivery = useCallback((orderId: string, validator: string) => {
    const now = new Date().toISOString()
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId &&
        o.status === 'pending_validation' &&
        o.requestedBy !== validator
          ? {
              ...o,
              status: 'delivered' as const,
              validatedBy: validator,
              validatedAt: now,
              deliveredAt: now,
            }
          : o,
      ),
    }))
  }, [])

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
              requestedAt: undefined,
            }
          : o,
      ),
    }))
  }, [])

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
              cancelRequestedAt: new Date().toISOString(),
            }
          : o,
      ),
    }))
  }, [])

  const validateCancellation = useCallback((orderId: string, validator: string) => {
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
  }, [])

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
              cancelRequestedAt: undefined,
            }
          : o,
      ),
    }))
  }, [])

  const resetData = useCallback(() => setState(seedState), [])

  return {
    state,
    loaded,
    addActivity,
    submitActivityForReview,
    approveActivity,
    rejectActivity,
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