import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { LogoMark } from './Brand'

/**
 * Guards application routes when Supabase is configured.
 * In demo mode (no Supabase env), everything stays accessible so the
 * interface can be explored without pretending authentication exists.
 */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { mode, initialized, session } = useAuth()
  const location = useLocation()

  if (mode === 'demo') return <>{children}</>

  if (!initialized) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-bg">
        <div className="flex flex-col items-center gap-4">
          <LogoMark className="h-12 w-12 animate-pulse-soft" />
          <p className="text-sm text-ink-secondary">Preparing your session…</p>
        </div>
      </div>
    )
  }

  if (!session) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return <>{children}</>
}

/** Keeps signed-in users out of the auth screens (except the verification landing). */
export function RequireGuest({ children }: { children: ReactNode }) {
  const { mode, initialized, session } = useAuth()
  const location = useLocation()

  // After email verification the user lands on /login?verified=1 — show the
  // confirmation even when the link already established a session.
  const verificationLanding = location.pathname === '/login' && location.search.includes('verified=1')

  if (mode === 'live' && initialized && session && !verificationLanding) {
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}
