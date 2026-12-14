import { useCallback, useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Loader2, Shield, ShieldCheck, Users, UserCog, UserPlus, Mail, KeyRound, Save } from 'lucide-react'
import { PageFrame } from '../components/PageFrame'
import { useAuth } from '../lib/auth'
import { supabase } from '../lib/supabase'
import { showToast } from '../components/ui/Toast'

type StaffRole = 'admin' | 'moderator' | 'editor'
type StaffMember = { user_id: string; role: StaffRole; display_name: string; username: string | null; email: string }
const roles: StaffRole[] = ['admin', 'moderator', 'editor']
const roleInfo: Record<StaffRole, { label: string; description: string }> = {
  admin: { label: 'Admin', description: 'Full access to staff and administration tools.' },
  moderator: { label: 'Moderator', description: 'Review identity checks and moderate reports.' },
  editor: { label: 'Editor', description: 'Edit approved content and announcements.' },
}

export function AdminPanel() {
  const { user } = useAuth()
  const isSuperAdmin = user?.app_metadata?.role === 'super_admin'
  const [allowed, setAllowed] = useState<boolean | null>(null)
  const [loading, setLoading] = useState(true)
  const [members, setMembers] = useState<StaffMember[]>([])
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<StaffRole>('moderator')
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState<StaffMember | null>(null)
  const [editEmail, setEditEmail] = useState('')
  const [editPassword, setEditPassword] = useState('')

  const load = useCallback(async () => {
    if (!supabase || !user) { setAllowed(false); setLoading(false); return }
    const { data, error } = await supabase.functions.invoke('manage-staff', { body: { action: 'list' } })
    if (error || data?.error) {
      setAllowed(false)
      setMembers([])
      if (data?.error && data.error !== 'Admin access required.') showToast('Could not load staff', data.error)
    } else {
      setAllowed(true)
      setMembers(Array.isArray(data?.members) ? data.members : [])
    }
    setLoading(false)
  }, [user])

  useEffect(() => { void load() }, [load])

  async function createStaff() {
    if (!supabase || saving) return
    setSaving(true)
    const { data, error } = await supabase.functions.invoke('manage-staff', {
      body: { action: 'create', displayName: name, email, password, role },
    })
    setSaving(false)
    if (error || data?.error) {
      showToast('Account was not created', data?.error || error?.message || 'Please try again.')
      return
    }
    showToast('Staff account created', 'The account must verify its email before signing in.')
    setName(''); setEmail(''); setPassword(''); setRole('moderator')
    await load()
  }

  function beginEdit(member: StaffMember) {
    setEditing(member); setEditEmail(member.email); setEditPassword('')
  }

  async function saveEdit() {
    if (!supabase || !editing || saving) return
    setSaving(true)
    const { data, error } = await supabase.functions.invoke('manage-staff', {
      body: { action: 'update', userId: editing.user_id, email: editEmail.trim().toLowerCase() !== editing.email.toLowerCase() ? editEmail : undefined, password: editPassword || undefined },
    })
    setSaving(false)
    if (error || data?.error) {
      showToast('Account was not updated', data?.error || error?.message || 'Please try again.')
      return
    }
    showToast('Account updated', data?.emailVerificationRequired ? 'The new email must be verified before sign-in.' : 'The new password is active.')
    setEditing(null); setEditPassword('')
    await load()
  }

  if (loading) return <PageFrame title="Staff dashboard"><div className="flex items-center gap-2 text-sm text-ink-muted"><Loader2 className="h-4 w-4 animate-spin" />Loading staff access…</div></PageFrame>
  if (!allowed) return <Navigate to="/" replace />

  return <PageFrame title="Staff dashboard" description="Manage TalkMora team accounts and access in one place.">
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        {roles.map(item => {
          const Icon = item === 'admin' ? ShieldCheck : item === 'moderator' ? Shield : UserCog
          return <section key={item} className="rounded-2xl border border-line bg-surface p-4">
            <div className="mb-2 flex items-center gap-2 text-ink"><Icon className="h-5 w-5" /><h2 className="text-sm font-semibold">{roleInfo[item].label}</h2></div>
            <p className="text-xs leading-relaxed text-ink-secondary">{roleInfo[item].description}</p>
            <p className="mt-3 text-2xl font-semibold text-ink">{members.filter(m => m.role === item).length}</p>
          </section>
        })}
      </div>

      <section className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
        <div className="mb-4 flex items-center gap-2"><UserPlus className="h-5 w-5 text-ink" /><h2 className="text-sm font-semibold text-ink">Create staff account</h2></div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-xs font-medium text-ink-secondary">Full name<input value={name} onChange={e => setName(e.target.value)} placeholder="Staff member name" className="mt-1 h-11 w-full rounded-xl border border-line bg-bg px-3 text-sm text-ink" /></label>
          <label className="text-xs font-medium text-ink-secondary">Email address<input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="name@example.com" className="mt-1 h-11 w-full rounded-xl border border-line bg-bg px-3 text-sm text-ink" /></label>
          <label className="text-xs font-medium text-ink-secondary">Temporary password<input type="password" value={password} onChange={e => setPassword(e.target.value)} minLength={12} placeholder="At least 12 characters" className="mt-1 h-11 w-full rounded-xl border border-line bg-bg px-3 text-sm text-ink" /></label>
          <label className="text-xs font-medium text-ink-secondary">Access role<select value={role} onChange={e => setRole(e.target.value as StaffRole)} className="mt-1 h-11 w-full rounded-xl border border-line bg-bg px-3 text-sm text-ink"><option value="moderator">Moderator</option><option value="editor">Editor</option>{isSuperAdmin && <option value="admin">Admin</option>}</select></label>
        </div>
        <p className="mt-3 text-xs text-ink-muted">New accounts remain email-unverified until the owner confirms their email. Passwords are never shown again after creation.</p>
        <button onClick={() => void createStaff()} disabled={saving || !name.trim() || !email.trim() || password.length < 12} className="mt-4 inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-fg disabled:opacity-50">{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}Create account</button>
      </section>

      {editing && <section className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between"><h2 className="text-sm font-semibold text-ink">Update {editing.display_name}</h2><button onClick={() => setEditing(null)} className="text-xs text-ink-muted">Cancel</button></div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-xs font-medium text-ink-secondary"><Mail className="mr-1 inline h-3.5 w-3.5" />Email address<input type="email" value={editEmail} onChange={e => setEditEmail(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-line bg-bg px-3 text-sm text-ink" /></label>
          <label className="text-xs font-medium text-ink-secondary"><KeyRound className="mr-1 inline h-3.5 w-3.5" />New password (optional)<input type="password" value={editPassword} onChange={e => setEditPassword(e.target.value)} placeholder="Leave blank to keep current" className="mt-1 h-11 w-full rounded-xl border border-line bg-bg px-3 text-sm text-ink" /></label>
        </div>
        <button onClick={() => void saveEdit()} disabled={saving || !editEmail.trim() || (editPassword.length > 0 && editPassword.length < 12)} className="mt-4 inline-flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-medium text-primary-fg disabled:opacity-50"><Save className="h-4 w-4" />Save changes</button>
      </section>}

      <section className="overflow-hidden rounded-2xl border border-line">
        <div className="flex items-center justify-between border-b border-line px-4 py-3"><div className="flex items-center gap-2"><Users className="h-4 w-4 text-ink" /><h2 className="text-sm font-semibold text-ink">Team accounts ({members.length})</h2></div></div>
        {members.length === 0 ? <p className="p-5 text-sm text-ink-muted">No staff accounts have been added yet.</p> : <div className="divide-y divide-line">
          {members.map(member => <div key={member.user_id} className="flex flex-wrap items-center gap-3 px-4 py-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-raised text-xs font-semibold text-ink">{member.display_name.slice(0, 1).toUpperCase()}</div>
            <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-ink">{member.display_name}</p><p className="truncate text-xs text-ink-muted">{member.email || member.username || member.user_id}</p></div>
            <span className="rounded-full bg-raised px-3 py-1 text-xs font-medium capitalize text-ink">{member.role}</span>
            <button onClick={() => beginEdit(member)} className="rounded-full border border-line px-3 py-2 text-xs font-medium text-ink hover:bg-raised">Edit account</button>
          </div>)}
        </div>}
      </section>
    </div>
  </PageFrame>
}
