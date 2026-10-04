'use client'

import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { UNIT_OPTIONS, todayISO } from '@/lib/data'
import type { NewOrderInput } from '@/hooks/use-app-data'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

type DraftItem = { name: string; quantity: string; unit: string }

const emptyItem = (): DraftItem => ({ name: '', quantity: '1', unit: 'piezas' })

type Props = {
  onCreate: (input: NewOrderInput) => void
}

export function NewOrderForm({ onCreate }: Props) {
  const [open, setOpen] = useState(false)
  const [client, setClient] = useState('')
  const [address, setAddress] = useState('')
  const [dueDate, setDueDate] = useState(todayISO)
  const [dueTime, setDueTime] = useState('')
  const [items, setItems] = useState<DraftItem[]>([emptyItem()])
  const [error, setError] = useState('')

  function reset() {
    setClient('')
    setAddress('')
    setDueDate(todayISO)
    setDueTime('')
    setItems([emptyItem()])
    setError('')
  }

  function updateItem(index: number, patch: Partial<DraftItem>) {
    setItems((prev) => prev.map((it, i) => (i === index ? { ...it, ...patch } : it)))
  }

  function addItem() {
    setItems((prev) => [...prev, emptyItem()])
  }

  function removeItem(index: number) {
    setItems((prev) => (prev.length === 1 ? prev : prev.filter((_, i) => i !== index)))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const cleanItems = items
      .map((it) => ({
        name: it.name.trim(),
        quantity: Math.max(1, Math.floor(Number(it.quantity) || 0)),
        unit: it.unit,
      }))
      .filter((it) => it.name.length > 0)

    if (!client.trim()) return setError('Escribe el nombre del cliente.')
    if (!dueDate) return setError('Indica la fecha de entrega.')
    if (!dueTime) return setError('Indica la hora de entrega.')
    if (cleanItems.length === 0) return setError('Agrega al menos un producto con nombre.')

    onCreate({
      client,
      address,
      dueDate,
      dueTime,
      items: cleanItems,
    })
    reset()
    setOpen(false)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        setOpen(v)
        if (!v) reset()
      }}
    >
      <DialogTrigger
      render={
        <Button className="gap-1.5">
        <Plus className="size-4" aria-hidden="true" />
         Nuevo pedido
        </Button>
        }
      />
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Cargar nuevo pedido</DialogTitle>
          <DialogDescription>
            Registra un pedido de cliente para prepararlo con su checklist de productos.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="order-client">Cliente</Label>
            <Input
              id="order-client"
              value={client}
              onChange={(e) => setClient(e.target.value)}
              placeholder="Ej. Florería La Rosa"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="order-address">Dirección de entrega</Label>
              <Input
                id="order-address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Calle, número, colonia"
              />
            </div>
            <div className='grid gap-4 sm:grid-cols-2'>
              <div className='space-y-1.5'>
                <label htmlFor='order-date'>Fecha de entrega</label>
                <input
                id="order-date"
                type='date'
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                ></input>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="order-time">Hora de entrega</Label>
              <Input
                id="order-time"
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Productos</Label>
              <Button type="button" variant="ghost" size="sm" onClick={addItem} className="gap-1.5">
                <Plus className="size-4" aria-hidden="true" />
                Agregar
              </Button>
            </div>

            <ul className="space-y-2">
              {items.map((item, index) => (
                <li key={index} className="flex items-end gap-2 rounded-lg border border-border p-2.5">
                  <div className="min-w-0 flex-1 space-y-1">
                    <Label htmlFor={`item-name-${index}`} className="text-xs text-muted-foreground">
                      Producto
                    </Label>
                    <Input
                      id={`item-name-${index}`}
                      value={item.name}
                      onChange={(e) => updateItem(index, { name: e.target.value })}
                      placeholder="Ej. Rosas rojas"
                    />
                  </div>
                  <div className="w-20 space-y-1">
                    <Label htmlFor={`item-qty-${index}`} className="text-xs text-muted-foreground">
                      Cant.
                    </Label>
                    <Input
                      id={`item-qty-${index}`}
                      type="number"
                      min={1}
                      value={item.quantity}
                      onChange={(e) => updateItem(index, { quantity: e.target.value })}
                    />
                  </div>
                  <div className="w-28 space-y-1">
                    <Label className="text-xs text-muted-foreground">Unidad</Label>
                    <Select
                      value={item.unit} onValueChange={(v) => {if (v !== null) {updateItem(index, { unit: v })}}}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {UNIT_OPTIONS.map((u) => (
                          <SelectItem key={u} value={u}>
                            {u}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeItem(index)}
                    disabled={items.length === 1}
                    aria-label="Quitar producto"
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </Button>
                </li>
              ))}
            </ul>
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <DialogFooter>
            <Button type="submit" className="w-full sm:w-auto">
              Guardar pedido
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
