import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Loader2, ShieldCheck } from 'lucide-react'
import { PageFrame } from '../components/PageFrame'
import { Switch } from '../components/ui/Switch'
import { useAuth } from '../lib/auth'
import { supabase } from '../lib/supabase'
import { showToast } from '../components/ui/Toast'

export function AdminVerificationSettings() {
  const { user } = useAuth()
  const [enabled, setEnabled] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [allowed, setAllowed] = useState(false)

  useEffect(() => {
    let active = true
    async function load() {
      if (!supabase || !user) { setLoading(false); return }
      const { data: { session } } = await supabase.auth.getSession()
      const role = session?.user.app_metadata?.role
      const { data: assignedRole } = await supabase.from('user_roles').select('role').eq('user_id', user.id).maybeSingle()
      if (!active) return
      if (role !== 'admin' && role !== 'super_admin' && assignedRole?.role !== 'admin') { setAllowed(false); setLoading(false); return }
      setAllowed(true)
      const { data, error } = await supabase.from('app_feature_settings').select('enabled').eq('key','identity_verification').single()
      if (active) {
        if (error) showToast('Could not load settings', error.message)
        else setEnabled(Boolean(data.enabled))
        setLoading(false)
      }
    }
    void load()
    return () => { active = false }
  }, [user])

  async function toggle(next: boolean) {
    if (!supabase || saving) return
    setSaving(true)
    const { error } = await supabase.from('app_feature_settings').update({ enabled: next, updated_at: new Date().toISOString(), updated_by: user?.id }).eq('key','identity_verification')
    setSaving(false)
    if (error) showToast('Setting was not changed', error.message)
    else { setEnabled(next); showToast(next ? 'Verification enabled' : 'Verification disabled', next ? 'Users will be asked to verify their identity.' : 'Users can continue with email OTP without identity verification.') }
  }

  if (loading) return <PageFrame title="Admin settings"><div className="flex items-center gap-2 text-sm text-ink-muted"><Loader2 className="h-4 w-4 animate-spin"/>Loading…</div></PageFrame>
  if (!allowed) return <Navigate to="/" replace />
  return <PageFrame title="Admin settings" description="Control optional account verification features.">
    <section className="max-w-2xl rounded-2xl border border-line p-5 space-y-4">
      <div className="flex items-center gap-3"><ShieldCheck className="h-5 w-5 text-accent-strong"/><div><h2 className="text-sm font-semibold text-ink">Identity verification</h2><p className="text-xs text-ink-secondary">One switch controls the user-facing verification flow.</p></div></div>
      <div className="flex items-center justify-between gap-4 rounded-xl bg-raised p-4">
        <div><p className="text-sm font-medium text-ink">{enabled ? 'Enabled' : 'Disabled'}</p><p className="mt-1 text-xs text-ink-secondary">{enabled ? 'Users must complete identity verification after email verification.' : 'Verification is hidden. Users continue with email OTP.'}</p></div>
        <Switch checked={enabled} onChange={toggle} disabled={saving}/>
      </div>
      <p className="text-xs leading-relaxed text-ink-muted">Only accounts with the trusted Supabase app_metadata role admin or super_admin can change this setting. New installations default to disabled.</p>
    </section>
  </PageFrame>
}
