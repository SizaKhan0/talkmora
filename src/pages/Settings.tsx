import { useState } from 'react'
import { CheckCircle2, Circle, Globe, KeyRound, Languages, Shield, Sparkles, Volume2 } from 'lucide-react'
import { currentUser } from '../lib/demo-data'
import { integrations } from '../integrations/config'
import { useTheme, type ThemePreference } from '../lib/theme'
import { cn } from '../lib/utils'
import { LanguageSelect } from '../components/LanguageSelect'
import { PageFrame } from '../components/PageFrame'
import { Avatar } from '../components/ui/Avatar'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Select } from '../components/ui/Select'
import { Switch } from '../components/ui/Switch'
import { showToast } from '../components/ui/Toast'

export function Settings() {
  return (
    <PageFrame title="Settings" description="Account, language, privacy, notifications and appearance.">
      <div className="space-y-4">
        <AccountSection />
        <LanguageSection />
        <PrivacySection />
        <NotificationsSection />
        <AppearanceSection />
        <IntegrationsSection />
      </div>
    </PageFrame>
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
              'Editing profiles arrives with accounts',
              'Profile editing needs user accounts and database storage (Supabase batch). This preview uses demo data.',
            )
          }
        >
          Edit profile
        </Button>
      </div>
      <div className="rounded-xl bg-raised px-3.5 py-2.5 text-[11px] leading-relaxed text-ink-secondary">
        You are using a <strong className="text-ink">demo profile</strong> — no real authentication is
        active. Sign-in arrives with the Supabase batch.
      </div>
    </Section>
  )
}

/* ── Language ─────────────────────────────────────────────────────────── */

function LanguageSection() {
  const [autoTranslate, setAutoTranslate] = useState(true)
  const [showOriginalFirst, setShowOriginalFirst] = useState(false)

  return (
    <Section title="Language & translation">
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
        <LanguageSelect value="en" onChange={() => undefined} className="w-44" />
      </SettingRow>
      <Switch
        checked={autoTranslate}
        onChange={setAutoTranslate}
        label="Auto-translate incoming messages"
        description="Show a demo translation under every message written in another language."
      />
      <Switch
        checked={showOriginalFirst}
        onChange={setShowOriginalFirst}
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

function PrivacySection() {
  const [readReceipts, setReadReceipts] = useState(true)
  const [onlineStatus, setOnlineStatus] = useState(true)
  const [e2ee, setE2ee] = useState(true)

  return (
    <Section title="Privacy">
      <Switch
        checked={e2ee}
        onChange={setE2ee}
        label="End-to-end encryption for direct messages"
        description="Planned default for 1:1 chats — verified once the database layer ships."
      />
      <Switch checked={readReceipts} onChange={setReadReceipts} label="Read receipts" description="Let contacts see when you have read a message." />
      <Switch checked={onlineStatus} onChange={setOnlineStatus} label="Online status" description="Show when you are active on TalkMora." />
      <SettingRow label="Sign-in security" icon={<KeyRound className="h-4 w-4" />}>
        <span className="text-xs text-ink-muted">Arrives with Supabase auth</span>
      </SettingRow>
    </Section>
  )
}

/* ── Notifications ────────────────────────────────────────────────────── */

function NotificationsSection() {
  const [messages, setMessages] = useState(true)
  const [calls, setCalls] = useState(true)
  const [groups, setGroups] = useState(true)

  return (
    <Section title="Notifications">
      <Switch checked={messages} onChange={setMessages} label="New messages" description="Notify me when a conversation receives a message." />
      <Switch checked={calls} onChange={setCalls} label="Incoming calls" description="Ring for audio and video calls (preview until LiveKit is connected)." />
      <Switch checked={groups} onChange={setGroups} label="Group activity" description="Mentions and messages in your groups." />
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
  return (
    <Section title="Integrations">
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
