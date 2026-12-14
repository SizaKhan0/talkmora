import { useEffect, useState, type ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { useAuth } from '../lib/auth'
import { supabase } from '../lib/supabase'

export function RequireIdentityApproval({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const location = useLocation()
  const [state, setState] = useState<'loading'|'disabled'|'required'|'approved'>('loading')
  useEffect(() => {
    let active = true
    async function check() {
      if (!supabase || !user) { if(active) setState('disabled'); return }
      const [{ data: feature }, { data: verification }] = await Promise.all([
        supabase.from('app_feature_settings').select('enabled').eq('key','identity_verification').maybeSingle(),
        supabase.from('identity_verifications').select('status').eq('user_id',user.id).eq('status','approved').limit(1).maybeSingle()
      ])
      if (!active) return
      if (!feature?.enabled) setState('disabled')
      else if (verification?.status === 'approved') setState('approved')
      else setState('required')
    }
    void check()
    return () => { active = false }
  }, [user])
  if (state === 'loading') return <div className="flex min-h-[100dvh] items-center justify-center gap-2 text-sm text-ink-muted"><Loader2 className="h-4 w-4 animate-spin"/>Checking account verification…</div>
  if (state === 'required' && location.pathname !== '/identity-verification' && !location.pathname.startsWith('/admin/')) return <Navigate to="/identity-verification" replace />
  if (state === 'required' && location.pathname === '/identity-verification') return <>{children}</>
  if (state === 'approved' && location.pathname === '/identity-verification') return <Navigate to="/" replace />
  return <>{children}</>
}
