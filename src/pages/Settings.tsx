import { useState } from 'react'
import {
  Bell,
  CheckCircle2,
  Cloud,
  Database,
  Globe,
  KeyRound,
  Languages,
  Monitor,
  Moon,
  Palette,
  Shield,
  Sparkles,
  Sun,
  Volume2,
  Workflow,
} from 'lucide-react'
import { integrations } from '../integrations/config'
import { currentUser } from '../lib/demo-data'
import { useTheme, type ThemePreference } from '../lib/theme'
import { cn } from '../lib/utils'
import { Badge } from '../components/ui/Badge'
import { Card, SectionCard } from '../components/ui/Card'
import { NoticeBanner } from '../components/ui/NoticeBanner'
import { Switch } from '../components/ui/Switch'
import { Tabs } from '../components/ui/Tabs'

type SettingsTab = 'appearance' | 'language' | 'notifications' | 'privacy' | 'integrations'

export function Settings() {
  const [tab, setTab] = useState<SettingsTab>('appearance')

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Settings</h1>
        <p className="mt-1 max-w-2xl text-sm text-ink-muted">
          Shape TalkMora around how you communicate — appearance, languages, notifications, privacy and
          integrations.
        </p>
      </div>

      <Tabs
        value={tab}
        onChange={(id) => setTab(id as SettingsTab)}
        tabs={[
          { id: 'appearance', label: 'Appearance', icon: <Palette className="h-4 w-4" /> },
          { id: 'language', label: 'Language', icon: <Languages className="h-4 w-4" /> },
          { id: 'notifications', label: 'Notifications', icon: <Bell className="h-4 w-4" /> },
          { id: 'privacy', label: 'Privacy', icon: <Shield className="h-4 w-4" /> },
          { id: 'integrations', label: 'Integrations', icon: <Workflow className="h-4 w-4" /> },
        ]}
      />

      {tab === 'appearance' ? <AppearanceSettings /> : null}
      {tab === 'language' ? <LanguageSettings /> : null}
      {tab === 'notifications' ? <NotificationSettings /> : null}
      {tab === 'privacy' ? <PrivacySettings /> : null}
      {tab === 'integrations' ? <IntegrationSettings /> : null}
    </div>
  )
}

/* ── Appearance ───────────────────────────────────────────────────────── */

function AppearanceSettings() {
  const { theme, setTheme } = useTheme()

  const options: { id: ThemePreference; label: string; description: string; icon: typeof Sun }[] = [
    { id: 'light', label: 'Light', description: 'Bright and airy for daytime', icon: Sun },
    { id: 'dark', label: 'Dark', description: 'Easy on the eyes after hours', icon: Moon },
    { id: 'system', label: 'System', description: 'Match your device settings', icon: Monitor },
  ]

  return (
    <div className="space-y-6">
      <SectionCard title="Theme" subtitle="Choose how TalkMora looks — changes apply instantly">
        <div className="grid gap-3 sm:grid-cols-3">
          {options.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setTheme(option.id)}
              aria-pressed={theme === option.id}
              className={cn(
                'tm-focus flex flex-col items-start gap-2 rounded-2xl border p-4 text-left transition-all duration-200',
                theme === option.id
                  ? 'border-primary/60 bg-primary/[0.07] shadow-[inset_0_0_0_1px] shadow-primary/30'
                  : 'border-line hover:border-ink-muted/50 hover:bg-ink/[0.03]',
              )}
            >
              <span
                className={cn(
                  'flex h-9 w-9 items-center justify-center rounded-xl',
                  theme === option.id ? 'bg-primary text-primary-fg' : 'bg-ink/[0.06] text-ink-secondary',
                )}
              >
                <option.icon className="h-4.5 w-4.5" />
              </span>
              <span className="text-sm font-semibold text-ink">{option.label}</span>
              <span className="text-[11px] leading-relaxed text-ink-muted">{option.description}</span>
              {theme === option.id ? (
                <Badge tone="primary" className="text-[9px]">
                  <CheckCircle2 className="h-3 w-3" /> Active
                </Badge>
              ) : null}
            </button>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Interface density & motion" subtitle="Comfort defaults for this build">
        <div className="space-y-4">
          <Switch checked onChange={() => undefined} label="Smooth animations" description="Subtle transitions across the interface (kept on in the foundation build)." />
          <Switch checked onChange={() => undefined} label="Compact conversation list" description="Show more conversations at once on desktop." />
          <Switch checked={false} onChange={() => undefined} label="Reduce motion" description="Follow your system’s reduce-motion preference (wired to a real setting in a later batch)." disabled />
        </div>
      </SectionCard>
    </div>
  )
}

/* ── Language ─────────────────────────────────────────────────────────── */

function LanguageSettings() {
  return (
    <div className="space-y-6">
      <NoticeBanner tone="info" title="Preferences are stored on this device only">
        Saving settings to your account needs the Supabase batch. Until then, these controls reflect the
        planned experience.
      </NoticeBanner>

      <SectionCard title="Interface & translation">
        <div className="space-y-4">
          <SettingRow label="Interface language" value="English (US)" icon={<Globe className="h-4 w-4" />} />
          <SettingRow label="Primary translation target" value="English" icon={<Languages className="h-4 w-4" />} />
          <SettingRow label="Native language" value="Bangla (বাংলা)" icon={<Sparkles className="h-4 w-4" />} />
          <div className="border-t border-line pt-4">
            <Switch checked onChange={() => undefined} label="Auto-translate incoming messages" description="Show a demo translation under every message in another language." />
          </div>
          <Switch checked onChange={() => undefined} label="Auto-translate live captions" description="Caption translation in Live Conversation rooms." />
          <Switch checked={false} onChange={() => undefined} label="Show original text first" description="When off, translations appear first with the original collapsed." />
        </div>
      </SectionCard>

      <SectionCard title="Voice">
        <div className="space-y-4">
          <Switch checked onChange={() => undefined} label="Speak translations aloud" description="Play translated text with text-to-speech (preview — no audio yet)." />
          <SettingRow label="Voice playback speed" value="1.0×" icon={<Volume2 className="h-4 w-4" />} />
        </div>
      </SectionCard>
    </div>
  )
}

/* ── Notifications ────────────────────────────────────────────────────── */

function NotificationSettings() {
  return (
    <SectionCard title="Notifications" subtitle="Choose what deserves your attention">
      <div className="space-y-4">
        <Switch checked onChange={() => undefined} label="New messages" description="Notify me when a conversation receives a message." />
        <Switch checked onChange={() => undefined} label="Mentions & group activity" description="When someone mentions you or posts in a group you manage." />
        <Switch checked onChange={() => undefined} label="Incoming calls" description="Ring for audio and video calls (preview until LiveKit is connected)." />
        <Switch checked={false} onChange={() => undefined} label="Translation summaries" description="A weekly digest of words translated and languages used." />
        <Switch checked={false} onChange={() => undefined} label="Product updates" description="News about new TalkMora features and build batches." />
      </div>
    </SectionCard>
  )
}

/* ── Privacy ──────────────────────────────────────────────────────────── */

function PrivacySettings() {
  return (
    <div className="space-y-6">
      <SectionCard title="Privacy & security" subtitle="Controls planned for the accounts batch">
        <div className="space-y-4">
          <Switch checked onChange={() => undefined} label="End-to-end encryption for direct messages" description="Planned default for 1:1 conversations (implemented with the database batch)." />
          <Switch checked onChange={() => undefined} label="Read receipts" description="Let contacts see when you have read a message." />
          <Switch checked={false} onChange={() => undefined} label="Online status" description="Show when you are active on TalkMora." />
          <Switch checked onChange={() => undefined} label="Auto-delete voice notes after 30 days" description="Keep storage lean without losing recent context." />
        </div>
      </SectionCard>

      <SectionCard title="Account security">
        <div className="space-y-4">
          <SettingRow label="Password & sign-in" value="Arrives with Supabase auth" icon={<KeyRound className="h-4 w-4" />} />
          <SettingRow label="Two-factor authentication" value="Planned" icon={<Shield className="h-4 w-4" />} />
          <SettingRow label="Active sessions" value="Planned" icon={<Monitor className="h-4 w-4" />} />
        </div>
      </SectionCard>
    </div>
  )
}

/* ── Integrations ─────────────────────────────────────────────────────── */

const INTEGRATION_ICONS: Record<string, typeof Database> = {
  supabase: Database,
  livekit: Volume2,
  huggingface: Sparkles,
  cloudflare: Cloud,
}

function IntegrationSettings() {
  const items = integrations()

  return (
    <div className="space-y-6">
      <NoticeBanner tone="demo" title="No backend is connected in this build">
        TalkMora keeps frontend and backend responsibilities separate. Each service below has a prepared
        integration point (<code className="rounded bg-ink/[0.06] px-1 py-0.5 text-[10px]">src/integrations/</code>)
        reading from environment variables — no keys are hardcoded, and none are required to run the UI.
      </NoticeBanner>

      <div className="grid gap-4 lg:grid-cols-2">
        {items.map((integration) => {
          const Icon = INTEGRATION_ICONS[integration.id] ?? Workflow
          return (
            <Card key={integration.id} className="p-5">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-ink">{integration.name}</p>
                    {integration.configured ? (
                      <Badge tone="success" dot>Configured</Badge>
                    ) : (
                      <Badge tone="neutral" dot>Not connected</Badge>
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted">{integration.description}</p>

                  <div className="mt-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">Will power</p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {integration.powers.map((power) => (
                        <Badge key={power} tone="primary" className="text-[9px]">{power}</Badge>
                      ))}
                    </div>
                  </div>

                  <div className="mt-3 rounded-lg bg-sunken/70 px-2.5 py-2">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                      Environment variables
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-ink-secondary">{integration.envVars.join(' · ')}</p>
                  </div>
                </div>
              </div>
            </Card>
          )
        })}
      </div>

      <SectionCard title="Environment setup" subtitle="For developers working on TalkMora">
        <ol className="list-decimal space-y-2 pl-5 text-xs leading-relaxed text-ink-secondary">
          <li>
            Copy <code className="rounded bg-ink/[0.06] px-1 py-0.5 text-[10px]">.env.example</code> to{' '}
            <code className="rounded bg-ink/[0.06] px-1 py-0.5 text-[10px]">.env.local</code>.
          </li>
          <li>Fill in only the services you use — the UI works without any of them.</li>
          <li>Never commit real keys; <code className="rounded bg-ink/[0.06] px-1 py-0.5 text-[10px]">.env*</code> files are git-ignored.</li>
          <li>Sign-in, live translation and calls unlock in the next build batches.</li>
        </ol>
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-line bg-sunken/50 px-3.5 py-2.5">
          <CheckCircle2 className="h-4 w-4 text-success" />
          <p className="text-[11px] text-ink-secondary">
            Current account: <strong>{currentUser.name}</strong> ({currentUser.email}) — demo profile, no
            real authentication yet.
          </p>
        </div>
      </SectionCard>
    </div>
  )
}

/* ── Shared row ───────────────────────────────────────────────────────── */

function SettingRow({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-line px-4 py-3">
      <div className="flex items-center gap-2.5">
        <span className="text-ink-muted">{icon}</span>
        <p className="text-sm font-medium text-ink">{label}</p>
      </div>
      <p className="text-xs text-ink-muted">{value}</p>
    </div>
  )
}
