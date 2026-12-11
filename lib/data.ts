export type Activity = {
  id: string
  title: string
  detail: string
  date: string
  time: string
  priority: 'low' | 'medium' | 'high'
  done: boolean
}

export type OrderItem = {
  id: string
  name: string
  quantity: number
  unit: string
  /** true = producto apartado/listo */
  reserved: boolean
  /** justificación obligatoria cuando reserved = false */
  reason: string
}

export type OrderStatus =
  | 'pending'
  | 'pending_validation'
  | 'pending_cancellation'
  | 'delivered'
  | 'cancelled'

export type Order = {
  id: string
  code: string
  client: string
  address: string
  /** fecha de entrega programada en formato YYYY-MM-DD */
  dueDate: string
  dueTime: string
  items: OrderItem[]
  status: OrderStatus
  /** quién registró/creó el pedido y cuándo */
  createdBy?: string
  createdAt?: string
  /** true cuando se entregó sin tener todos los productos apartados */
  partial: boolean
  /** trabajador que registró la entrega */
  deliveredBy?: string
  /** fecha/hora de la entrega final (validada o completa) */
  deliveredAt?: string
  /** trabajador que solicitó la entrega parcial y cuándo */
  requestedBy?: string
  requestedAt?: string
  /** trabajador que validó la entrega parcial y cuándo */
  validatedBy?: string
  validatedAt?: string
  /** justificación obligatoria al solicitar la cancelación */
  cancelReason?: string
  /** trabajador que solicitó la cancelación y cuándo */
  cancelRequestedBy?: string
  cancelRequestedAt?: string
  /** trabajador que validó la cancelación y cuándo */
  cancelledBy?: string
  cancelledAt?: string
}

export type AppState = {
  activities: Activity[]
  orders: Order[]
}

export const UNIT_OPTIONS = ['paquetes','manojos','cajas', 'piezas', 'docenas', 'ramos', 'tallos'] as const

const today = new Intl.DateTimeFormat('es-MX', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
}).format(new Date())

export const todayLabel = today.charAt(0).toUpperCase() + today.slice(1)

/** Fecha de hoy en formato YYYY-MM-DD (para inputs date). */
export const todayISO = (() => {
  const d = new Date()
  const offset = d.getTimezoneOffset()
  return new Date(d.getTime() - offset * 60000).toISOString().slice(0, 10)
})()

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat('es-MX', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso))
}

/** Formatea la fecha y hora de entrega de un pedido. */
export function formatDueDate(date: string, time: string): string {
  if (!date) return time || 'Sin fecha'
  const d = new Date(`${date}T${time || '00:00'}`)
  const datePart = new Intl.DateTimeFormat('es-MX', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  }).format(d)
  return time ? `${datePart} · ${time}` : datePart
}

export const seedState: AppState = {
  activities: [
    {
      id: 'a1',
      title: 'Revisar cámara de refrigeración',
      detail: 'Verificar temperatura (2–5 °C) y estado general de las flores en frío.',
      date: todayISO,
      time: '07:00',
      priority: 'high',
      done: true,
    },
    {
      id: 'a2',
      title: 'Corte y limpieza de tallos',
      detail: 'Preparar lotes de rosas y tulipanes recibidos en la mañana.',
      date: todayISO,
      time: '08:30',
      priority: 'medium',
      done: false,
    },
    {
      id: 'a3',
      title: 'Preparar pedidos del día',
      detail: 'Apartar productos según los pedidos confirmados de clientes.',
      date: todayISO,
      time: '10:00',
      priority: 'high',
      done: false,
    },
    {
      id: 'a4',
      title: 'Cargar rutas de reparto',
      detail: 'Organizar cajas por zona y confirmar con los choferes.',
      date: todayISO,
      time: '13:00',
      priority: 'medium',
      done: false,
    },
    {
      id: 'a5',
      title: 'Inventario de cierre',
      detail: 'Registrar mermas y actualizar existencias del almacén.',
      date: todayISO,
      time: '17:30',
      priority: 'low',
      done: false,
    },
  ],
  orders: [
    {
      id: 'o1',
      code: 'PED-1042',
      client: 'Florería La Rosa',
      address: 'Av. Reforma 123, Col. Centro',
      dueDate: todayISO,
      dueTime: '11:00',
      status: 'pending',
      partial: false,
      items: [
        { id: 'o1i1', name: 'Rosas rojas', quantity: 12, unit: 'docenas', reserved: true, reason: '' },
        { id: 'o1i2', name: 'Girasoles', quantity: 20, unit: 'piezas', reserved: false, reason: '' },
        { id: 'o1i3', name: 'Follaje eucalipto', quantity: 5, unit: 'manojos', reserved: false, reason: '' },
      ],
    },
    {
      id: 'o2',
      code: 'PED-1043',
      client: 'Eventos Primavera',
      address: 'Calle Jardines 45, Col. Las Flores',
      dueDate: todayISO,
      dueTime: '14:30',
      status: 'pending',
      partial: false,
      items: [
        { id: 'o2i1', name: 'Tulipanes amarillos', quantity: 30, unit: 'piezas', reserved: false, reason: '' },
        { id: 'o2i2', name: 'Lilis blancos', quantity: 15, unit: 'piezas', reserved: false, reason: '' },
        { id: 'o2i3', name: 'Gerberas rosas', quantity: 24, unit: 'piezas', reserved: false, reason: '' },
        { id: 'o2i4', name: 'Base floral esponja', quantity: 10, unit: 'piezas', reserved: false, reason: '' },
      ],
    },
    {
      id: 'o3',
      code: 'PED-1044',
      client: 'Hotel Vista Verde',
      address: 'Blvd. Costero 890',
      dueDate: todayISO,
      dueTime: '16:00',
      status: 'pending',
      partial: false,
      items: [
        { id: 'o3i1', name: 'Orquídeas', quantity: 8, unit: 'piezas', reserved: false, reason: '' },
        { id: 'o3i2', name: 'Rosas blancas', quantity: 6, unit: 'docenas', reserved: false, reason: '' },
      ],
    },
  ],
}
