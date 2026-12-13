import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeftRight,
  ArrowRight,
  Copy,
  Check,
  Languages,
  Mic2,
  MessageSquarePlus,
  Phone,
  PhoneIncoming,
  PhoneMissed,
  PhoneOutgoing,
  Sparkles,
} from 'lucide-react'
import {
  calls,
  conversations,
  contacts,
  currentUser,
  dashboardStats,
  favoriteLanguages,
} from '../lib/demo-data'
import { languageByCode } from '../lib/languages'
import { demoTranslate } from '../lib/demo-translations'
import { copyToClipboard } from '../hooks/useDemoNotice'
import { cn, formatToday, greeting } from '../lib/utils'
import { Avatar } from '../components/ui/Avatar'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card, SectionCard } from '../components/ui/Card'
import { IconButton } from '../components/ui/IconButton'
import { LanguageSelect } from '../components/LanguageSelect'

export function Dashboard() {
  return (
    <div className="space-y-6">
      <WelcomeHero />
      <StatsRow />

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <RecentConversations />
          <RecentCalls />
        </div>
        <div className="space-y-6">
          <QuickTranslate />
          <FavoriteLanguages />
        </div>
      </div>
    </div>
  )
}

/* ── Welcome hero ─────────────────────────────────────────────────────── */

function WelcomeHero() {
  return (
    <Card className="relative overflow-hidden border-0 tm-gradient-brand text-white shadow-glow">
      {/* Decorative orbs */}
      <div className="pointer-events-none absolute -right-10 -top-10 h-56 w-56 rounded-full bg-white/15 blur-2xl animate-float" />
      <div className="pointer-events-none absolute -bottom-16 right-1/4 h-48 w-48 rounded-full bg-cyan-300/20 blur-2xl animate-float" style={{ animationDelay: '1.2s' }} />
      <div className="pointer-events-none absolute inset-0 tm-noise opacity-40" />

      <div className="relative p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Badge className="bg-white/15 text-white ring-1 ring-white/25">
              <Sparkles className="h-3 w-3" /> Foundation build · Demo data
            </Badge>
            <h1 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">
              {greeting()}, {currentUser.name.split(' ')[0]} 👋
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/85">
              Speak Freely. Connect Globally. — your multilingual workspace is taking shape. Explore the
              new interface below; translation, calls and sign-in arrive in the next build batches.
            </p>
            <p className="mt-1 text-xs text-white/60">{formatToday()}</p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Link to="/translation">
              <Button
                variant="secondary"
                icon={<Languages className="h-4 w-4" />}
                className="bg-white text-primary-strong shadow-lg hover:bg-white/90"
              >
                Translate text
              </Button>
            </Link>
            <Link to="/voice-translation">
              <Button
                variant="secondary"
                icon={<Mic2 className="h-4 w-4" />}
                className="border border-white/30 bg-white/10 text-white hover:bg-white/20"
              >
                Voice translate
              </Button>
            </Link>
            <Link to="/messages">
              <Button
                variant="secondary"
                icon={<MessageSquarePlus className="h-4 w-4" />}
                className="border border-white/30 bg-white/10 text-white hover:bg-white/20"
              >
                New conversation
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </Card>
  )
}

/* ── Stats ────────────────────────────────────────────────────────────── */

function StatsRow() {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {dashboardStats.map((stat, index) => (
        <Card
          key={stat.label}
          className="p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card"
          style={{ animationDelay: `${index * 60}ms` }}
        >
          <p className="text-xs font-medium text-ink-muted">{stat.label}</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-ink">{stat.value}</p>
          <p className="mt-1 text-[11px] text-ink-muted">{stat.hint}</p>
        </Card>
      ))}
    </div>
  )
}

/* ── Recent conversations ─────────────────────────────────────────────── */

function RecentConversations() {
  return (
    <SectionCard
      title="Recent conversations"
      subtitle="Your busiest chats across languages"
      flush
      action={
        <Link
          to="/messages"
          className="tm-focus inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-primary transition-colors hover:bg-primary/10"
        >
          View all <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      }
    >
      <ul className="divide-y divide-line/70">
        {conversations.slice(0, 5).map((conversation) => (
          <li key={conversation.id}>
            <Link
              to="/messages"
              className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-ink/[0.03]"
            >
              <Avatar
                name={conversation.name}
                size="sm"
                status={conversation.kind === 'group' ? undefined : conversation.online ? 'online' : 'offline'}
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate text-sm font-semibold text-ink">{conversation.name}</p>
                  {conversation.kind === 'group' ? (
                    <Badge tone="neutral" className="text-[9px]">
                      {conversation.memberCount} members
                    </Badge>
                  ) : null}
                  {conversation.pinned ? <Badge tone="primary" className="text-[9px]">Pinned</Badge> : null}
                </div>
                <p className="truncate text-xs text-ink-muted">{conversation.preview}</p>
              </div>
              <div className="flex flex-col items-end gap-1.5">
                <span className="text-[10px] text-ink-muted">{conversation.time}</span>
                {conversation.unread > 0 ? (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-bold text-primary-fg">
                    {conversation.unread}
                  </span>
                ) : null}
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </SectionCard>
  )
}

/* ── Recent calls ─────────────────────────────────────────────────────── */

const CALL_ICONS = {
  incoming: PhoneIncoming,
  outgoing: PhoneOutgoing,
  missed: PhoneMissed,
} as const

function RecentCalls() {
  return (
    <SectionCard
      title="Recent calls"
      subtitle="Calls are a preview — LiveKit connects in a later batch"
      flush
      action={
        <Link
          to="/calls"
          className="tm-focus inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-primary transition-colors hover:bg-primary/10"
        >
          View all <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      }
    >
      <ul className="divide-y divide-line/70">
        {calls.slice(0, 4).map((call) => {
          const contact = contacts.find((c) => c.id === call.contactId)
          const Icon = CALL_ICONS[call.direction]
          return (
            <li key={call.id} className="flex items-center gap-3 px-5 py-3.5">
              <Avatar name={contact?.name ?? 'Unknown'} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink">{contact?.name}</p>
                <div className="flex items-center gap-1.5 text-[11px] text-ink-muted">
                  <Icon
                    className={cn('h-3.5 w-3.5', call.direction === 'missed' ? 'text-danger' : 'text-success')}
                  />
                  <span className="capitalize">{call.direction}</span>
                  <span>·</span>
                  <span>{call.type}</span>
                  <span>·</span>
                  <span>{call.duration}</span>
                </div>
              </div>
              <span className="text-[10px] text-ink-muted">{call.time}</span>
              <IconButton
                label={`Call ${contact?.name}`}
                icon={<Phone className="h-4 w-4" />}
                variant="outline"
                size="sm"
              />
            </li>
          )
        })}
      </ul>
    </SectionCard>
  )
}

/* ── Quick translation panel ──────────────────────────────────────────── */

function QuickTranslate() {
  const [from, setFrom] = useState('bn')
  const [to, setTo] = useState('en')
  const [text, setText] = useState('সুপ্রভাত')
  const [copied, setCopied] = useState(false)

  const result = demoTranslate(text, to)

  function swap() {
    setFrom(to)
    setTo(from)
  }

  async function copy() {
    if (result.text && (await copyToClipboard(result.text))) {
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    }
  }

  return (
    <SectionCard
      title="Quick translation"
      subtitle="Demo phrasebook — a real provider connects later"
      action={
        <Link
          to="/translation"
          className="tm-focus inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-primary transition-colors hover:bg-primary/10"
        >
          Open full <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      }
    >
      <div className="space-y-3">
        <div className="flex items-end gap-2">
          <LanguageSelect label="From" value={from} onChange={setFrom} exclude={to} className="flex-1" />
          <IconButton
            label="Swap languages"
            icon={<ArrowLeftRight className="h-4 w-4" />}
            variant="outline"
            onClick={swap}
            className="mb-0.5"
          />
          <LanguageSelect label="To" value={to} onChange={setTo} exclude={from} className="flex-1" />
        </div>

        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          aria-label="Text to translate"
          rows={2}
          className="w-full resize-none rounded-xl border border-line bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-ink-muted tm-focus focus:border-primary/60"
          placeholder="Type a phrase…"
        />

        <div className="rounded-xl border border-warning/30 bg-warning/[0.06] p-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <Badge tone="demo">Demo output</Badge>
              <p className="mt-2 text-sm text-ink">
                {result.text ?? (
                  <span className="text-xs leading-relaxed text-ink-muted">
                    No demo translation for this phrase yet. Try a preset phrase like “Good morning” —
                    real translations arrive when a provider is connected.
                  </span>
                )}
              </p>
            </div>
            {result.text ? (
              <IconButton
                label={copied ? 'Copied' : 'Copy translation'}
                icon={copied ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />}
                size="sm"
                onClick={copy}
              />
            ) : null}
          </div>
        </div>
      </div>
    </SectionCard>
  )
}

/* ── Favorite languages ───────────────────────────────────────────────── */

function FavoriteLanguages() {
  return (
    <SectionCard title="Favorite languages" subtitle="Your most used language pairs">
      <div className="grid grid-cols-2 gap-2.5">
        {favoriteLanguages.map((code) => {
          const language = languageByCode(code)
          if (!language) return null
          return (
            <div
              key={code}
              className="group flex items-center gap-2.5 rounded-xl border border-line px-3 py-2.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-soft"
            >
              <span className="text-xl leading-none">{language.flag}</span>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-ink">{language.name}</p>
                <p className="truncate text-[10px] text-ink-muted">{language.nativeName}</p>
              </div>
            </div>
          )
        })}
      </div>
      <p className="mt-3 text-[11px] leading-relaxed text-ink-muted">
        Language preferences will sync with your profile once accounts are enabled (Supabase batch).
      </p>
    </SectionCard>
  )
}
