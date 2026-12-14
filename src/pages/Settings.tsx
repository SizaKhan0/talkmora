import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, Circle, Globe, KeyRound, Languages, Shield, Sparkles, Volume2, Loader2, LogOut, Camera } from 'lucide-react'
import { currentUser } from '../lib/demo-data'
import { integrations } from '../integrations/config'
import { useTheme, type ThemePreference } from '../lib/theme'
import { useAuth } from '../lib/auth'
import { fetchUserSettings, saveUserSettings } from '../lib/db'
import { isSupabaseConfigured, type UserSettingsRow } from '../lib/supabase'
import { cn } from '../lib/utils'
import { LanguageSelect } from '../components/LanguageSelect'
import { PageFrame } from '../components/PageFrame'
import { Avatar } from '../components/ui/Avatar'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { Switch } from '../components/ui/Switch'
import { showToast } from '../components/ui/Toast'

type UserPrefs = Omit<UserSettingsRow, 'user_id'>

const DEFAULT_PREFS: UserPrefs = {
  auto_translate: false,
  translate_to: 'en',
  show_original_first: true,
  speak_translations: false,
  read_receipts: true,
  online_visibility: true,
  notifications_messages: true,
  notifications_calls: true,
  notifications_groups: true,
}

export function Settings() {
  const { mode, user } = useAuth()
  const live = mode === 'live' && Boolean(user)
  const [prefs, setPrefs] = useState<UserPrefs>(DEFAULT_PREFS)

  useEffect(() => {
    if (!live || !user) return
    let cancelled = false
    void (async () => {
      const result = await fetchUserSettings(user.id)
      if (cancelled || !result.ok || !result.data) return
      const { user_id: _userId, updated_at: _updatedAt, ...rest } = result.data as UserSettingsRow & {
        updated_at?: string
      }
      void _userId
      void _updatedAt
      setPrefs((current) => ({ ...current, ...rest }))
    })()
    return () => {
      cancelled = true
    }
  }, [live, user])

  const updatePrefs = useCallback(
    (patch: Partial<UserPrefs>) => {
      setPrefs((current) => ({ ...current, ...patch }))
      if (live && user) {
        void saveUserSettings(user.id, patch).then((result) => {
          if (!result.ok) showToast('Could not save preference', result.message)
        })
      }
    },
    [live, user],
  )

  return (
    <PageFrame title="Settings" description="Account, language, privacy, notifications and appearance.">
      <div className="space-y-4">
        <AccountSection />
        <IdentitySection />
        <LanguageSection prefs={prefs} onUpdate={updatePrefs} live={live} />
        <PrivacySection prefs={prefs} onUpdate={updatePrefs} live={live} />
        <NotificationsSection prefs={prefs} onUpdate={updatePrefs} />
        <AppearanceSection />
        <IntegrationsSection />
      </div>
    </PageFrame>
  )
}

function IdentitySection() {
  return (
    <Section title="Identity verification">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <Shield className="mt-0.5 h-5 w-5 text-accent-strong" />
          <div>
            <p className="text-sm font-semibold text-ink">Verify your identity</p>
            <p className="mt-1 max-w-lg text-xs leading-relaxed text-ink-secondary">Submit a National ID, driving licence or passport image through our private verification flow and check your review status.</p>
          </div>
        </div>
        <Link to="/identity-verification" className="inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-sm font-medium text-primary-fg transition-colors hover:bg-primary-strong">Open verification</Link>
      </div>
    </Section>
  )
}

/* ── Section shell ────────────────────────────────────────────────────── */

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-line">
      <h2 className="border-b border-line bg-raised/50 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-ink-secondary">
        {title}
      </h2>
      <div className="space-y-4 px-4 py-4">{children}</div>
    </section>
  )
}

/* ── Account ──────────────────────────────────────────────────────────── */

function AccountSection() {
  const { mode, user, profile, profileLoading, updateProfile, signOut } = useAuth()
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  const [displayName, setDisplayName] = useState('')
  const [username, setUsername] = useState('')
  const [bio, setBio] = useState('')
  const [country, setCountry] = useState('')
  const [language, setLanguage] = useState('en')
  const [photoUrl, setPhotoUrl] = useState('')

  function startEditing() {
    setDisplayName(profile?.displayName ?? '')
    setUsername(profile?.username ?? '')
    setBio(profile?.bio ?? '')
    setCountry(profile?.country ?? '')
    setLanguage(profile?.preferredLanguage ?? 'en')
    setPhotoUrl(profile?.photoUrl ?? '')
    setError(null)
    setSaved(false)
    setEditing(true)
  }

  async function save() {
    setError(null)
    setSaved(false)
    setSaving(true)
    const result = await updateProfile({
      displayName: displayName.trim(),
      username: username.trim(),
      bio: bio.trim(),
      country: country.trim(),
      preferredLanguage: language,
      photoUrl: photoUrl.trim(),
    })
    setSaving(false)
    if (result) {
      setError(result.message)
      return
    }
    setSaved(true)
    setEditing(false)
    showToast('Profile updated', 'Your profile changes were saved to your account.')
  }

  if (mode === 'demo') {
    return (
      <Section title="Account">
        <div className="flex items-center gap-3">
          <Avatar name={currentUser.name} size="lg" status="online" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ink">{currentUser.name}</p>
            <p className="truncate text-xs text-ink-muted">{currentUser.email}</p>
            <p className="truncate text-xs text-ink-muted">{currentUser.role} · {currentUser.location}</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              showToast(
                'Authentication is not configured',
                'Add Supabase environment variables to .env.local to create a real account and edit your profile.',
              )
            }
          >
            Edit profile
          </Button>
        </div>
        <div className="rounded-xl bg-raised px-3.5 py-2.5 text-[11px] leading-relaxed text-ink-secondary">
          You are using a <strong className="text-ink">demo profile</strong> — Supabase is not
          configured in this environment, so no real authentication is active. The screens below show
          exactly how accounts will work once connected.
        </div>
      </Section>
    )
  }

  return (
    <Section title="Account">
      <div className="flex items-center gap-3">
        <Avatar
          name={profile?.displayName || user?.email || 'User'}
          photo={profile?.photoUrl ?? undefined}
          size="lg"
          status="online"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-ink">
            {profile?.displayName || 'Your profile'}
            {profileLoading ? <Loader2 className="ml-2 inline h-3 w-3 animate-spin text-ink-muted" /> : null}
          </p>
          <p className="truncate text-xs text-ink-muted">
            {profile?.username ? `@${profile.username}` : 'no username yet'} · {user?.email}
          </p>
          <p className="truncate text-[11px] text-ink-muted">
            {profile?.country ? `${profile.country} · ` : ''}
            {profile?.preferredLanguage ? `Preferred language: ${profile.preferredLanguage.toUpperCase()}` : ''}
            {profile?.createdAt ? ` · Joined ${new Date(profile.createdAt).toLocaleDateString()}` : ''}
          </p>
        </div>
        {!editing ? (
          <Button variant="outline" size="sm" onClick={startEditing}>
            Edit profile
          </Button>
        ) : null}
      </div>

      {profile?.bio && !editing ? (
        <p className="rounded-xl bg-raised px-3.5 py-2.5 text-xs leading-relaxed text-ink-secondary">
          {profile.bio}
        </p>
      ) : null}

      {editing ? (
        <div className="space-y-3 rounded-2xl border border-line p-4">
          {error ? (
            <p className="rounded-xl border border-accent-strong/30 bg-accent/10 px-3.5 py-2.5 text-xs text-accent-strong">
              {error}
            </p>
          ) : null}
          <div className="grid gap-3 sm:grid-cols-2">
            <Input label="Display name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Your name" />
            <Input
              label="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase())}
              placeholder="a-z, 0-9 and _ (3–24)"
              hint="Unique across TalkMora."
            />
          </div>
          <Input label="Bio" value={bio} onChange={(e) => setBio(e.target.value)} placeholder="A short line about you" hint={`${bio.length}/500`} />
          <div className="grid gap-3 sm:grid-cols-2">
            <Input label="Country" value={country} onChange={(e) => setCountry(e.target.value)} placeholder="e.g. Bangladesh" />
            <div>
              <p className="mb-1.5 text-xs font-medium text-ink-secondary">Preferred language</p>
              <LanguageSelect value={language} onChange={setLanguage} />
            </div>
          </div>
          <Input
            label="Profile photo URL"
            value={photoUrl}
            onChange={(e) => setPhotoUrl(e.target.value)}
            placeholder="https://…"
            icon={<Camera className="h-4 w-4" />}
            hint="A public image URL. File uploads arrive with Cloudflare R2 storage."
          />
          <div className="flex items-center gap-2 pt-1">
            <Button size="sm" onClick={save} disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> Saving…
                </>
              ) : (
                'Save changes'
              )}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setEditing(false)} disabled={saving}>
              Cancel
            </Button>
          </div>
        </div>
      ) : null}

      {saved && !editing ? (
        <p className="flex items-center gap-1.5 text-xs text-accent-strong">
          <CheckCircle2 className="h-3.5 w-3.5" /> Profile updated successfully.
        </p>
      ) : null}

      <div className="flex items-center justify-between gap-3 rounded-xl bg-raised px-3.5 py-2.5">
        <p className="text-[11px] leading-relaxed text-ink-secondary">
          Your email <strong className="text-ink">{user?.email}</strong> is private — it is never shown
          to other members. Sign-in security is managed by Supabase.
        </p>
        <Button
          variant="danger"
          size="sm"
          onClick={() => {
            void signOut()
          }}
        >
          <LogOut className="h-3.5 w-3.5" /> Sign out
        </Button>
      </div>
    </Section>
  )
}

/* ── Language ─────────────────────────────────────────────────────────── */

function LanguageSection({
  prefs,
  onUpdate,
  live,
}: {
  prefs: UserPrefs
  onUpdate: (patch: Partial<UserPrefs>) => void
  live: boolean
}) {
  return (
    <Section title="Language & translation">
      <div className="rounded-xl bg-raised px-3.5 py-2.5 text-[11px] leading-relaxed text-ink-secondary">
        {live ? (
          <>
            <strong className="text-ink">Live mode:</strong> your chats are real conversations stored
            in your account. <strong className="text-ink">Automatic translation</strong> is being
            prepared — translation previews stay clearly marked as demo until the translation service
            connects.
          </>
        ) : (
          <>
            <strong className="text-ink">About messaging:</strong> the chat screen shows{' '}
            <strong className="text-ink">demo conversations</strong> — clearly marked with a Demo label —
            because no Supabase account is configured. Preferences below are saved in this browser
            only.
          </>
        )}
      </div>
      <SettingRow label="Interface language" icon={<Globe className="h-4 w-4" />}>
        <Select
          aria-label="Interface language"
          className="w-44"
          defaultValue="en"
          options={[
            { value: 'en', label: 'English' },
            { value: 'bn', label: 'বাংলা (Bangla)' },
            { value: 'hi', label: 'हिन्दी (Hindi)' },
            { value: 'es', label: 'Español (Spanish)' },
            { value: 'ar', label: 'العربية (Arabic)' },
          ]}
        />
      </SettingRow>
      <SettingRow label="Translate messages into" icon={<Languages className="h-4 w-4" />}>
        <LanguageSelect
          value={prefs.translate_to}
          onChange={(value) => onUpdate({ translate_to: value })}
          className="w-44"
        />
      </SettingRow>
      <Switch
        checked={prefs.auto_translate}
        onChange={(value) => onUpdate({ auto_translate: value })}
        label="Auto-translate incoming messages"
        description="Show a translation under every message written in another language."
      />
      <Switch
        checked={prefs.show_original_first}
        onChange={(value) => onUpdate({ show_original_first: value })}
        label="Show original text first"
        description="When off, the translation appears directly under the original message."
      />
      <SettingRow label="Voice playback speed" icon={<Volume2 className="h-4 w-4" />}>
        <Select
          aria-label="Voice playback speed"
          className="w-44"
          defaultValue="1"
          options={[
            { value: '0.75', label: '0.75×' },
            { value: '1', label: '1.0×' },
            { value: '1.25', label: '1.25×' },
          ]}
        />
      </SettingRow>
    </Section>
  )
}

/* ── Privacy ──────────────────────────────────────────────────────────── */

function PrivacySection({
  prefs,
  onUpdate,
  live,
}: {
  prefs: UserPrefs
  onUpdate: (patch: Partial<UserPrefs>) => void
  live: boolean
}) {
  const [e2ee, setE2ee] = useState(true)

  return (
    <Section title="Privacy">
      <Switch
        checked={e2ee}
        onChange={setE2ee}
        label="End-to-end encryption for direct messages"
        description="Planned default for 1:1 chats — the status will be verified, never claimed before it is real."
      />
      <Switch
        checked={prefs.read_receipts}
        onChange={(value) => onUpdate({ read_receipts: value })}
        label="Read receipts"
        description="Let contacts see when you have read a message."
      />
      <Switch
        checked={prefs.online_visibility}
        onChange={(value) => onUpdate({ online_visibility: value })}
        label="Online status"
        description="Show when you are active on TalkMora."
      />
      <SettingRow label="Sign-in security" icon={<KeyRound className="h-4 w-4" />}>
        <span className="text-xs text-ink-muted">
          {live ? 'Managed by Supabase Auth (email verification on)' : 'Available once Supabase is configured'}
        </span>
      </SettingRow>
    </Section>
  )
}

/* ── Notifications ────────────────────────────────────────────────────── */

function NotificationsSection({
  prefs,
  onUpdate,
}: {
  prefs: UserPrefs
  onUpdate: (patch: Partial<UserPrefs>) => void
}) {
  return (
    <Section title="Notifications">
      <Switch
        checked={prefs.notifications_messages}
        onChange={(value) => onUpdate({ notifications_messages: value })}
        label="New messages"
        description="Notify me when a conversation receives a message."
      />
      <Switch
        checked={prefs.notifications_calls}
        onChange={(value) => onUpdate({ notifications_calls: value })}
        label="Incoming calls"
        description="Ring for audio and video calls (preview until calling is connected)."
      />
      <Switch
        checked={prefs.notifications_groups}
        onChange={(value) => onUpdate({ notifications_groups: value })}
        label="Group activity"
        description="Mentions and messages in your groups."
      />
    </Section>
  )
}

/* ── Appearance ───────────────────────────────────────────────────────── */

function AppearanceSection() {
  const { theme, setTheme } = useTheme()
  const options: { id: ThemePreference; label: string }[] = [
    { id: 'light', label: 'Light' },
    { id: 'dark', label: 'Dark' },
    { id: 'system', label: 'System' },
  ]

  return (
    <Section title="Appearance">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-ink">Theme</p>
          <p className="mt-0.5 text-xs text-ink-muted">Light, dark — or follow your device settings.</p>
        </div>
        <div className="flex rounded-full border border-line p-1">
          {options.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setTheme(option.id)}
              aria-pressed={theme === option.id}
              className={cn(
                'tm-focus rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors',
                theme === option.id ? 'bg-primary text-primary-fg' : 'text-ink-secondary hover:text-ink',
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
    </Section>
  )
}

/* ── Integrations ─────────────────────────────────────────────────────── */

function IntegrationsSection() {
  const live = isSupabaseConfigured
  return (
    <Section title="Integrations">
      <div className="flex items-center gap-3 rounded-xl border border-line px-3.5 py-2.5">
        <span
          className={cn(
            'flex h-8 w-8 items-center justify-center rounded-full',
            live ? 'bg-accent/12 text-accent-strong' : 'bg-raised text-ink-muted',
          )}
        >
          {live ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-ink">Application mode</p>
          <p className="truncate text-[11px] text-ink-muted">
            {live
              ? 'Live — real Supabase authentication, profiles and conversations.'
              : 'Demo — sample data only; no Supabase environment variables are set.'}
          </p>
        </div>
        {live ? (
          <Badge tone="success" dot>Live</Badge>
        ) : (
          <Badge tone="demo" dot>Demo</Badge>
        )}
      </div>
      <p className="text-xs leading-relaxed text-ink-secondary">
        TalkMora keeps frontend and backend separate. No keys are hardcoded — services connect through
        environment variables (<code className="rounded bg-raised px-1 py-0.5 text-[10px]">.env.local</code>).
      </p>
      <ul className="space-y-2">
        {integrations().map((integration) => (
          <li
            key={integration.id}
            className="flex items-center gap-3 rounded-xl border border-line px-3.5 py-2.5"
          >
            <span
              className={cn(
                'flex h-8 w-8 items-center justify-center rounded-full',
                integration.configured ? 'bg-accent/12 text-accent-strong' : 'bg-raised text-ink-muted',
              )}
            >
              {integration.configured ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-ink">{integration.name}</p>
              <p className="truncate text-[11px] text-ink-muted">{integration.description}</p>
            </div>
            {integration.configured ? (
              <Badge tone="success" dot>Configured</Badge>
            ) : (
              <Badge tone="neutral" dot>Not connected</Badge>
            )}
          </li>
        ))}
      </ul>
      <div className="flex items-start gap-2 rounded-xl bg-raised px-3.5 py-2.5 text-[11px] leading-relaxed text-ink-secondary">
        <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" />
        <span>
          Demo features (translations, voice sessions, calls) are clearly labelled until these services
          are connected in the next build batches. <Shield className="mx-0.5 inline h-3 w-3" /> No billing
          or paid resources are enabled.
        </span>
      </div>
    </Section>
  )
}

/* ── Row helper ───────────────────────────────────────────────────────── */

function SettingRow({
  label,
  icon,
  children,
}: {
  label: string
  icon: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2.5">
        <span className="text-ink-muted">{icon}</span>
        <p className="text-sm font-medium text-ink">{label}</p>
      </div>
      {children}
    </div>
  )
}
