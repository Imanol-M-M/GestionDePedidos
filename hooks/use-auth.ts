'use client'

import { useCallback, useEffect, useState } from 'react'

const SESSION_KEY = 'floraapp-session-v1'

// Credenciales temporales solicitadas para el prototipo.
const WORKERS: Record<string, { password: string; name: string }> = {
  imanol: { password: '123', name: 'Imanol' },
  sofia: { password: '123', name: 'Sofía' },
}

export function useAuth() {
  const [user, setUser] = useState<string | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    setUser(localStorage.getItem(SESSION_KEY))
    setReady(true)
  }, [])

  const login = useCallback((username: string, password: string) => {
    const key = username.trim().toLowerCase()
    const worker = WORKERS[key]
    if (worker && worker.password === password) {
      localStorage.setItem(SESSION_KEY, worker.name)
      setUser(worker.name)
      return { ok: true as const }
    }
    return { ok: false as const, error: 'Usuario o contraseña incorrectos.' }
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(SESSION_KEY)
    setUser(null)
  }, [])

  return { user, ready, login, logout }
}
