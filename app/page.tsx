'use client'

import { useAuth } from '@/hooks/use-auth'
import { LoginForm } from '@/components/login-form'
import { Dashboard } from '@/components/dashboard'

export default function Page() {
  const { user, ready, login, logout } = useAuth()

  if (!ready) {
    return <div className="min-h-dvh bg-background" />
  }

  if (!user) {
    return <LoginForm onLogin={login} />
  }

  return <Dashboard user={user} onLogout={logout} />
}
