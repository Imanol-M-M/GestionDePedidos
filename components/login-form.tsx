'use client'

import { type FormEvent, useState } from 'react'
import { Flower2, Lock, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

type Props = {
  onLogin: (username: string, password: string) => { ok: boolean; error?: string }
}

export function LoginForm({ onLogin }: Props) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const result = onLogin(username, password)
    if (!result.ok) setError(result.error ?? 'No se pudo iniciar sesión.')
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-gradient-to-b from-secondary to-background px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
            <Flower2 className="size-7" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">FloraApp</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Distribuidora de flores · Acceso de trabajadores
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-sm"
        >
          <div className="space-y-2">
            <Label htmlFor="username">Usuario</Label>
            <div className="relative">
              <User
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="username"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value)
                  setError(null)
                }}
                placeholder="imanol"
                autoComplete="username"
                className="pl-9"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Contraseña</Label>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  setError(null)
                }}
                placeholder="••••"
                autoComplete="current-password"
                className="pl-9"
                required
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="text-sm font-medium text-destructive">
              {error}
            </p>
          )}

          <Button type="submit" className="w-full">
            Iniciar sesión
          </Button>

          <p className="text-center text-xs text-muted-foreground">
            Acceso de prueba — usuario <span className="font-medium text-foreground">imanol</span>, contraseña{' '}
            <span className="font-medium text-foreground">123</span>
          </p>
        </form>
      </div>
    </main>
  )
}
