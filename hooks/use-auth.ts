'use client'

import { use, useCallback, useEffect, useState } from 'react'
import type { UserRole } from '@/lib/data'

const SESSION_KEY = 'floraapp-session-v2'

export type AuthSession = {
  name: string
  role: UserRole
}

// Credenciales temporales solicitadas para el prototipo.
const WORKERS: Record<string, { password: string; name: string; role: UserRole }> = {
  imanol: { password: '123', name: 'Imanol', role: 'supervisor' },
  sofia: { password: '123', name: 'Sofía', role: 'operator' },
}

export function useAuth() {
  const [session, setSession] = useState<AuthSession | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    try{
      const raw = localStorage.getItem(SESSION_KEY)
      if(raw) setSession(JSON.parse(raw) as AuthSession)
    }catch {
      localStorage.removeItem(SESSION_KEY)
    }
    setReady(true)
  }, [])

  const login = useCallback((username: string, password: string) => {
    const key = username.trim().toLowerCase()
    const worker = WORKERS[key]
    if (worker && worker.password === password) {
      const nextSession: AuthSession = {name: worker.name, role: worker.role}
      localStorage.setItem(SESSION_KEY, JSON.stringify(nextSession))
      setSession(nextSession)
      return { ok: true as const }
    }
    return { ok: false as const, error: 'Usuario o contraseña incorrectos.' }
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(SESSION_KEY)
    setSession(null)
  }, [])

  return {
    user: session?.name ?? null,
    role: session?.role ?? 'operator',
    ready,
    login,
    logout,
  }
}
