import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Loader2, Shield, ShieldCheck, Users, UserCog, Trash2 } from 'lucide-react'
import { PageFrame } from '../components/PageFrame'
import { useAuth } from '../lib/auth'
import { supabase } from '../lib/supabase'
import { showToast } from '../components/ui/Toast'

type StaffRole = 'admin' | 'moderator' | 'editor'
type StaffMember = { user_id: string; role: StaffRole; display_name: string; username: string | null }

const roleInfo: Record<StaffRole, { label: string; description: string }> = {
  admin: { label: 'Admin', description: 'Full access to all administration tools and staff roles.' },
  moderator: { label: 'Moderator', description: 'Review identity checks and moderate reports/content.' },
  editor: { label: 'Editor', description: 'Edit approved content and announcements only.' },
}

export function AdminPanel() {
  const { user } = useAuth()
  const [allowed, setAllowed] = useState(false)
  const [loading, setLoading] = useState(true)
  const [members, setMembers] = useState<StaffMember[]>([])
  const [profiles, setProfiles] = useState<Array<{ id: string; display_name: string; username: string | null }>>([])
  const [selectedUser, setSelectedUser] = useState('')
  const [selectedRole, setSelectedRole] = useState<StaffRole>('moderator')
  const [saving, setSaving] = useState(false)

  async function load() {
    if (!supabase || !user) { setLoading(false); return }
    const { data: ownRole } = await supabase.from('user_roles').select('role').eq('user_id', user.id).maybeSingle()
    const isAdmin = user.app_metadata?.role === 'admin' || user.app_metadata?.role === 'super_admin' || ownRole?.role === 'admin'
    setAllowed(Boolean(isAdmin))
    if (!isAdmin) { setLoading(false); return }
    const [{ data: roles, error: rolesError }, { data: people, error: peopleError }] = await Promise.all([
      supabase.from('user_roles').select('user_id, role').order('created_at', { ascending: false }),
      supabase.from('profiles').select('id, display_name, username').order('created_at', { ascending: false }).limit(500),
    ])
    if (rolesError || peopleError) showToast('Could not load staff', rolesError?.message || peopleError?.message)
    const personRows = people ?? []
    setProfiles(personRows)
    const byId = new Map(personRows.map(p => [p.id, p]))
    setMembers((roles ?? []).map(row => ({
      user_id: row.user_id ?? '',
      role: row.role as StaffRole,
      display_name: byId.get(row.user_id ?? '')?.display_name || 'TalkMora member',
      username: byId.get(row.user_id ?? '')?.username ?? null,
    })))
    setLoading(false)
  }

  useEffect(() => { void load() }, [user])

  async function assignRole() {
    if (!supabase || !user || !selectedUser || saving) return
    setSaving(true)
    const { error } = await supabase.from('user_roles').upsert(
      { user_id: selectedUser, role: selectedRole, assigned_by: user.id, updated_at: new Date().toISOString() },
      { onConflict: 'user_id' },
    )
    setSaving(false)
    if (error) showToast('Role was not changed', error.message)
    else { showToast('Staff role updated', `Assigned ${roleInfo[selectedRole].label} access.`); setSelectedUser(''); await load() }
  }

  async function removeRole(userId: string) {
    if (!supabase || userId === user?.id) return
    const { error } = await supabase.from('user_roles').delete().eq('user_id', userId)
    if (error) showToast('Could not remove role', error.message)
    else { showToast('Staff access removed', 'The account no longer has a staff role.'); await load() }
  }

  if (loading) return <PageFrame title="Admin panel"><div className="flex items-center gap-2 text-sm text-ink-muted"><Loader2 className="h-4 w-4 animate-spin"/>Loading staff access…</div></PageFrame>
  if (!allowed) return <Navigate to="/" replace />

  const assignedIds = new Set(members.map(m => m.user_id))
  const available = profiles.filter(p => !assignedIds.has(p.id))
  return <PageFrame title="Admin panel" description="One simple place to manage TalkMora staff and access.">
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        {(['admin','moderator','editor'] as StaffRole[]).map(role => (
          <section key={role} className="rounded-2xl border border-line p-4">
            <div className="mb-2 flex items-center gap-2 text-ink">{role === 'admin' ? <ShieldCheck className="h-5 w-5"/> : role === 'moderator' ? <Shield className="h-5 w-5"/> : <UserCog className="h-5 w-5"/>}<h2 className="text-sm font-semibold">{roleInfo[role].label}</h2></div>
            <p className="text-xs leading-relaxed text-ink-secondary">{roleInfo[role].description}</p>
          </section>
        ))}
      </div>

      <section className="rounded-2xl border border-line p-4 sm:p-5">
        <div className="mb-4 flex items-center gap-2"><Users className="h-5 w-5 text-ink"/><h2 className="text-sm font-semibold text-ink">Add staff member</h2></div>
        <div className="grid gap-3 sm:grid-cols-[1fr_180px_auto]">
          <select value={selectedUser} onChange={e => setSelectedUser(e.target.value)} className="h-11 min-w-0 rounded-xl border border-line bg-surface px-3 text-sm text-ink">
            <option value="">Choose a TalkMora user…</option>
            {available.map(p => <option key={p.id} value={p.id}>{p.display_name || p.username || p.id}{p.username ? ` · @${p.username}` : ''}</option>)}
          </select>
          <select value={selectedRole} onChange={e => setSelectedRole(e.target.value as StaffRole)} className="h-11 rounded-xl border border-line bg-surface px-3 text-sm text-ink">
            <option value="moderator">Moderator</option><option value="editor">Editor</option><option value="admin">Admin</option>
          </select>
          <button onClick={() => void assignRole()} disabled={!selectedUser || saving} className="h-11 rounded-full bg-primary px-5 text-sm font-medium text-primary-fg disabled:opacity-50">{saving ? 'Saving…' : 'Assign role'}</button>
        </div>
        <p className="mt-2 text-xs text-ink-muted">Only Admins can assign or remove staff roles. Your own role cannot be removed here.</p>
      </section>

      <section className="overflow-hidden rounded-2xl border border-line">
        <div className="border-b border-line px-4 py-3"><h2 className="text-sm font-semibold text-ink">Staff members <span className="ml-1 text-ink-muted">({members.length})</span></h2></div>
        {members.length === 0 ? <p className="p-5 text-sm text-ink-muted">No staff roles assigned yet.</p> : <div className="divide-y divide-line">
          {members.map(member => <div key={member.user_id} className="flex items-center gap-3 px-4 py-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-raised text-xs font-semibold text-ink">{member.display_name.slice(0,1).toUpperCase()}</div>
            <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-ink">{member.display_name}</p><p className="truncate text-xs text-ink-muted">{member.username ? `@${member.username} · ` : ''}{member.user_id}</p></div>
            <span className="rounded-full bg-raised px-3 py-1 text-xs font-medium capitalize text-ink">{member.role}</span>
            <button onClick={() => void removeRole(member.user_id)} disabled={member.user_id === user?.id} title="Remove staff role" className="rounded-lg p-2 text-ink-muted hover:bg-raised hover:text-ink disabled:opacity-30"><Trash2 className="h-4 w-4"/></button>
          </div>)}
        </div>}
      </section>
    </div>
  </PageFrame>
}
