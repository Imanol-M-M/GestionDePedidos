'use client'

import { useCallback, useState } from 'react'
import {
  AlertTriangle,
  ClipboardList,
  Flower2,
  ListChecks,
  LogOut,
  PackageCheck,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react'
import { getOrderTimeStatus, todayISO, todayLabel } from '@/lib/data'
import { useAppData } from '@/hooks/use-app-data'
import { useAuth } from '@/hooks/use-auth'
import { ActivitiesPanel } from '@/components/activities-panel'
import { HistoryPanel } from '@/components/history-panel'
import { OrdersPanel } from '@/components/orders-panel'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ToastContainer, type ToastMessage, type ToastType } from '@/components/ui/toast-banner'

type Props = {
  user: string
  onLogout: () => void
}

export function Dashboard({ user, onLogout }: Props) {
  const { role } = useAuth()
  const isSupervisor = role === 'supervisor'

  const {
    state,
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
  } = useAppData()

  const [toasts, setToasts] = useState<ToastMessage[]>([])
  const [confirmResetOpen, setConfirmResetOpen] = useState(false)

  const notify = useCallback((title: string, type: ToastType = 'success', description?: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    setToasts((prev) => [...prev, { id, title, description, type }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 3500)
  }, [])

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  // Métricas operativas del turno
  const activeOrders = state.orders.filter(
    (o) => o.status !== 'delivered' && o.status !== 'cancelled',
  )
  const activeCount = activeOrders.length

  const urgentOrTodayCount = activeOrders.filter((o) => {
    const ts = getOrderTimeStatus(o.dueDate, o.dueTime)
    return o.dueDate === todayISO || ts === 'overdue' || ts === 'soon'
  }).length

  const overdueCount = activeOrders.filter(
    (o) => getOrderTimeStatus(o.dueDate, o.dueTime) === 'overdue',
  ).length

  const pendingValidationsCount = activeOrders.filter(
    (o) => o.status === 'pending_validation' || o.status === 'pending_cancellation',
  ).length

  const historyCount = state.orders.filter(
    (o) => o.status === 'delivered' || o.status === 'cancelled',
  ).length

  const pendingActivitiesCount = state.activities.filter(
    (a) => a.status !== 'approved',
  ).length

  const inReviewActivitiesCount = state.activities.filter(
    (a) => a.status === 'in_review',
  ).length

  return (
    <div className="min-h-dvh bg-background">
      <header className="sticky top-0 z-10 border-b border-border bg-card/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Flower2 className="size-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold leading-tight text-foreground">
                Girasoles y Follajes de la Baja
              </p>
              <p className="text-xs capitalize text-muted-foreground">{todayLabel}</p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <div className="hidden items-center gap-1.5 text-sm text-muted-foreground sm:flex">
              <span>
                Hola, <span className="font-medium text-foreground">{user}</span>
              </span>
              <Badge variant="outline" className="text-[10px] uppercase">
                {isSupervisor ? 'Supervisor' : 'Operador'}
              </Badge>
            </div>

            {isSupervisor && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setConfirmResetOpen(true)}
                className="gap-1.5"
                title="Restaurar datos de demostración"
              >
                <RotateCcw className="size-4" aria-hidden="true" />
                <span className="hidden md:inline">Reiniciar</span>
              </Button>
            )}

            <Button variant="outline" size="sm" onClick={onLogout} className="gap-1.5">
              <LogOut className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">Salir</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-5">
        {/* Resumen rápido del turno (KPIs) */}
        <section aria-label="Resumen operativo del turno" className="grid gap-3 sm:grid-cols-3">
          <div className="flex items-center justify-between rounded-xl border border-border bg-card p-3.5 shadow-2xs">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Pedidos hoy / urgentes</p>
              <p className="mt-1 text-2xl font-semibold text-foreground">{urgentOrTodayCount}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {overdueCount > 0 ? (
                  <span className="font-medium text-destructive">
                    {overdueCount} vencido{overdueCount === 1 ? '' : 's'}
                  </span>
                ) : (
                  'Sin pedidos vencidos'
                )}
              </p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <ClipboardList className="size-5" aria-hidden="true" />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-border bg-card p-3.5 shadow-2xs">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Por validar</p>
              <p className="mt-1 text-2xl font-semibold text-foreground">
                {pendingValidationsCount}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {pendingValidationsCount > 0
                  ? 'Requieren firma de otro usuario'
                  : 'Sin firmas pendientes'}
              </p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600">
              <ShieldAlert className="size-5" aria-hidden="true" />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-border bg-card p-3.5 shadow-2xs">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Actividades abiertas</p>
              <p className="mt-1 text-2xl font-semibold text-foreground">
                {pendingActivitiesCount}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {inReviewActivitiesCount > 0
                  ? `${inReviewActivitiesCount} en revisión`
                  : 'Operación al corriente'}
              </p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-lg bg-secondary text-foreground">
              <ListChecks className="size-5" aria-hidden="true" />
            </div>
          </div>
        </section>

        <Tabs defaultValue="orders" className="space-y-6">
          <TabsList className="grid w-full max-w-xl grid-cols-3">
            <TabsTrigger value="orders" className="gap-1.5 text-xs sm:text-sm">
              <ClipboardList className="size-4 shrink-0" aria-hidden="true" />
              <span>Pedidos</span>
              {activeCount > 0 && (
                <Badge variant="secondary" className="ml-0.5 h-5 min-w-5 justify-center px-1">
                  {activeCount}
                </Badge>
              )}
            </TabsTrigger>

            <TabsTrigger value="delivered" className="gap-1.5 text-xs sm:text-sm">
              <PackageCheck className="size-4 shrink-0" aria-hidden="true" />
              <span>Historial</span>
              {historyCount > 0 && (
                <Badge variant="secondary" className="ml-0.5 h-5 min-w-5 justify-center px-1">
                  {historyCount}
                </Badge>
              )}
            </TabsTrigger>

            <TabsTrigger value="activities" className="gap-1.5 text-xs sm:text-sm">
              <ListChecks className="size-4 shrink-0" aria-hidden="true" />
              <span>Actividades</span>
              {pendingActivitiesCount > 0 && (
                <Badge variant="secondary" className="ml-0.5 h-5 min-w-5 justify-center px-1">
                  {pendingActivitiesCount}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="orders">
            <OrdersPanel
              orders={state.orders}
              currentUser={user}
              onToggleReserved={setItemReserved}
              onReasonChange={setItemReason}
              onSubmitDelivery={(id) => {
                const target = state.orders.find((o) => o.id === id)
                const isComplete = target?.items.every((it) => it.reserved)
                submitDelivery(id, user)
                if (isComplete) {
                  notify(`Pedido ${target?.code ?? ''} entregado`, 'success')
                } else {
                  notify(
                    `Entrega parcial enviada a validación`,
                    'warning',
                    'Otro trabajador debe validar los faltantes.',
                  )
                }
              }}
              onValidate={(id) => {
                const target = state.orders.find((o) => o.id === id)
                validateDelivery(id, user)
                notify(`Entrega de ${target?.code ?? ''} validada`, 'success')
              }}
              onReject={(id) => {
                rejectDelivery(id)
                notify('Entrega parcial rechazada', 'info', 'El pedido regresó a preparación.')
              }}
              onCreate={(input) => {
                addOrder(input, user)
                notify('Pedido creado', 'success', `Cliente: ${input.client}`)
              }}
              onRequestCancellation={(id, reason) => {
                const target = state.orders.find((o) => o.id === id)
                requestCancellation(id, reason, user)
                notify(
                  `Cancelación solicitada (${target?.code ?? ''})`,
                  'warning',
                  'Requiere aprobación de otro usuario.',
                )
              }}
              onValidateCancellation={(id) => {
                const target = state.orders.find((o) => o.id === id)
                validateCancellation(id, user)
                notify(`Pedido ${target?.code ?? ''} cancelado`, 'info')
              }}
              onRejectCancellation={(id) => {
                rejectCancellation(id)
                notify('Cancelación rechazada', 'info', 'El pedido continúa activo.')
              }}
            />
          </TabsContent>

          <TabsContent value="delivered">
            <HistoryPanel orders={state.orders} />
          </TabsContent>

          <TabsContent value="activities">
            <ActivitiesPanel
              activities={state.activities}
              currentUser={user}
              currentRole={role}
              onCreate={(input) => {
                addActivity(input, user)
                notify('Actividad programada', 'success', `Asignada a: ${input.assignedTo}`)
              }}
              onSubmitForReview={(id, note) => {
                submitActivityForReview(id, user, note)
                notify('Actividad enviada a revisión', 'info')
              }}
              onApprove={(id, note) => {
                approveActivity(id, user, note)
                notify('Actividad aprobada', 'success')
              }}
              onReject={(id, reason) => {
                rejectActivity(id, user, reason)
                notify('Actividad devuelta con observaciones', 'warning')
              }}
            />
          </TabsContent>
        </Tabs>
      </main>

      {/* Diálogo de confirmación para reiniciar datos */}
      <Dialog open={confirmResetOpen} onOpenChange={setConfirmResetOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="size-5 text-destructive" aria-hidden="true" />
              ¿Reiniciar datos de demostración?
            </DialogTitle>
            <DialogDescription>
              Esta acción borrará los pedidos y actividades actuales guardados en este navegador y
              restaurará los datos iniciales de ejemplo.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmResetOpen(false)}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                resetData()
                setConfirmResetOpen(false)
                notify('Datos restaurados al estado inicial', 'info')
              }}
            >
              Sí, reiniciar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  )
}