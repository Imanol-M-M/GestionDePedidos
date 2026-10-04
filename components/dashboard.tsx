'use client'

import { ClipboardList, Flower2, ListChecks, LogOut, PackageCheck, RotateCcw } from 'lucide-react'
import { todayLabel } from '@/lib/data'
import { useAppData } from '@/hooks/use-app-data'
import { ActivitiesPanel } from '@/components/activities-panel'
import { OrdersPanel } from '@/components/orders-panel'
import { HistoryPanel } from '@/components/history-panel'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { OrderCard } from './order-card'

type Props = {
  user: string
  onLogout: () => void
}

export function Dashboard({ user, onLogout }: Props) {
  const {
  state,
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
} = useAppData()

  const activeCount = state.orders.filter(
  (o) => o.status !== 'delivered' && o.status !== 'cancelled'
).length

const historyCount = state.orders.filter(
  (o) =>
    o.status === 'delivered' ||
    o.status === 'cancelled'
).length

  return (
    <div className="min-h-dvh bg-background">
      <header className="sticky top-0 z-10 border-b border-border bg-card/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Flower2 className="size-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-semibold leading-tight text-foreground">Girasoles y Follajes de la Baja</p>
              <p className="text-xs capitalize text-muted-foreground">{todayLabel}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden text-sm text-muted-foreground sm:inline">
              Hola, <span className="font-medium text-foreground">{user}</span>
            </span>
            <Button variant="ghost" size="sm" onClick={resetData} className="gap-1.5">
              <RotateCcw className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">Reiniciar</span>
            </Button>
            <Button variant="outline" size="sm" onClick={onLogout} className="gap-1.5">
              <LogOut className="size-4" aria-hidden="true" />
              Salir
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6">
        <Tabs defaultValue="orders" className="space-y-6">
          <TabsList className="grid w-full max-w-xl grid-cols-3">
            <TabsTrigger value="orders" className="gap-1.5">
              <ClipboardList className="size-4" aria-hidden="true" />
              Pedidos
              {activeCount > 0 && (
                <Badge variant="secondary" className="ml-0.5 h-5 min-w-5 justify-center px-1">
                  {activeCount}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="delivered" className="gap-1.5">
              <PackageCheck className="size-4" aria-hidden="true" />
              Historial
              {historyCount > 0 && (
                <Badge variant="secondary" className="ml-0.5 h-5 min-w-5 justify-center px-1">
                  {historyCount}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="activities" className="gap-1.5">
              <ListChecks className="size-4" aria-hidden="true" />
              Actividades
            </TabsTrigger>
          </TabsList>

          <TabsContent value="orders">
            <OrdersPanel
              orders={state.orders}
              currentUser={user}
              onToggleReserved={setItemReserved}
              onReasonChange={setItemReason}
              onSubmitDelivery={(id) => submitDelivery(id, user)}
              onValidate={(id) => validateDelivery(id, user)}
              onReject={rejectDelivery}
              onCreate={(input) => addOrder(input, user)}
              onRequestCancellation={(id, reason) =>
                requestCancellation(id, reason, user)
              }
              onValidateCancellation={(id) =>
                validateCancellation(id, user)
              }
              onRejectCancellation={rejectCancellation}
            />
          </TabsContent>

          

          <TabsContent value="delivered">
            <HistoryPanel orders={state.orders} />
          </TabsContent>

          <TabsContent value="activities">
            <ActivitiesPanel activities={state.activities} onToggle={toggleActivity} onCreate={addActivity}/>
          </TabsContent>
          
        </Tabs>
      </main>
    </div>
  )
}
