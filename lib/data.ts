export type UserRole = 'supervisor' | 'operator'

export type ActivityStatus = 'pending' | 'in_review' | 'approved' | 'rejected'

export type OrderSource = "manual" | "whatsapp"

export type Activity = {
  id: string
  title: string
  detail: string
  date: string
  time: string
  priority: 'low' | 'medium' | 'high'
  status: ActivityStatus
  /** Responsable asignado ('Equipo' o nombre del trabajador) */
  assignedTo: string
  createdBy: string
  createdAt: string
  /** Datos de ejecución cuando el operador la marca como realizada */
  completedBy?: string
  completedAt?: string
  completionNote?: string
  /** Datos de revisión por parte de un supervisor */
  reviewedBy?: string
  reviewedAt?: string
  reviewNote?: string
}

export const TEAM_MEMBERS = ['Equipo', 'Imanol', 'Sofía'] as const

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

export type OrderPriority = 'normal' | 'urgent' | 'event'
export type DeliveryType = 'delivery' | 'pickup'

export type Order = {
  id: string
  code: string
  client: string
  phone?: string
  deliveryType: DeliveryType
  address: string
  /** fecha de entrega programada en formato YYYY-MM-DD */
  dueDate: string
  dueTime: string
  priority: OrderPriority
  notes?: string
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

  source?: OrderSource
}

export type AppState = {
  activities: Activity[]
  orders: Order[]
}

export const UNIT_OPTIONS = [
  'paquetes',
  'manojos',
  'cajas',
  'piezas',
  'docenas',
  'ramos',
  'tallos',
] as const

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

export type OrderTimeStatus = 'overdue' | 'soon' | 'today' | 'upcoming'

/** Evalúa qué tan próxima o vencida está la entrega de un pedido activo. */
export function getOrderTimeStatus(dueDate: string, dueTime: string): OrderTimeStatus {
  if (!dueDate) return 'upcoming'
  const due = new Date(`${dueDate}T${dueTime || '23:59'}`)
  const now = new Date()
  const diffMs = due.getTime() - now.getTime()

  if (diffMs < 0) return 'overdue'
  if (diffMs <= 2 * 60 * 60 * 1000) return 'soon' // 2 horas o menos
  if (dueDate === todayISO) return 'today'
  return 'upcoming'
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
      status: 'approved',
      assignedTo: 'Sofía',
      createdBy: 'Imanol',
      createdAt: new Date().toISOString(),
      completedBy: 'Sofía',
      completedAt: new Date().toISOString(),
      reviewedBy: 'Imanol',
      reviewedAt: new Date().toISOString(),
    },
    {
      id: 'a2',
      title: 'Corte y limpieza de tallos',
      detail: 'Preparar lotes de rosas y tulipanes recibidos en la mañana.',
      date: todayISO,
      time: '08:30',
      priority: 'medium',
      status: 'pending',
      assignedTo: 'Equipo',
      createdBy: 'Imanol',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'a3',
      title: 'Preparar pedidos del día',
      detail: 'Apartar productos según los pedidos confirmados de clientes.',
      date: todayISO,
      time: '10:00',
      priority: 'high',
      status: 'pending',
      assignedTo: 'Equipo',
      createdBy: 'Imanol',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'a4',
      title: 'Cargar rutas de reparto',
      detail: 'Organizar cajas por zona y confirmar con los choferes.',
      date: todayISO,
      time: '13:00',
      priority: 'medium',
      status: 'pending',
      assignedTo: 'Equipo',
      createdBy: 'Imanol',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'a5',
      title: 'Inventario de cierre',
      detail: 'Registrar mermas y actualizar existencias del almacén.',
      date: todayISO,
      time: '17:30',
      priority: 'low',
      status: 'pending',
      assignedTo: 'Equipo',
      createdBy: 'Imanol',
      createdAt: new Date().toISOString(),
    },
  ],
  orders: [
    {
      id: 'o1',
      code: 'PED-1042',
      client: 'Florería La Rosa',
      phone: '664 123 4567',
      deliveryType: 'delivery',
      address: 'Av. Reforma 123, Col. Centro',
      dueDate: todayISO,
      dueTime: '11:00',
      priority: 'urgent',
      notes: 'Entregar hidratado en cubeta, preguntar por Sra. Martha.',
      status: 'pending',
      createdBy: 'Imanol',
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
      phone: '664 987 6543',
      deliveryType: 'delivery',
      address: 'Calle Jardines 45, Col. Las Flores',
      dueDate: todayISO,
      dueTime: '14:30',
      priority: 'event',
      notes: 'Boda salón Jardines — revisar apertura de tulipanes.',
      status: 'pending',
      createdBy: 'Imanol',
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
      deliveryType: 'pickup',
      address: 'Recoge en bodega',
      dueDate: todayISO,
      dueTime: '16:00',
      priority: 'normal',
      status: 'pending',
      createdBy: 'Sofía',
      partial: false,
      items: [
        { id: 'o3i1', name: 'Orquídeas', quantity: 8, unit: 'piezas', reserved: false, reason: '' },
        { id: 'o3i2', name: 'Rosas blancas', quantity: 6, unit: 'docenas', reserved: false, reason: '' },
      ],
    },
  ],
}