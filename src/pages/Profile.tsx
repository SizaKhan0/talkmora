import { Link } from 'react-router-dom'
import {
  Calendar,
  Edit3,
  Globe,
  Languages,
  MapPin,
  MessageSquare,
  Phone,
  Settings as SettingsIcon,
  Sparkles,
  TrendingUp,
} from 'lucide-react'
import { calls, conversations, currentUser, translationHistory } from '../lib/demo-data'
import { languageByCode } from '../lib/languages'
import { useDemoNotice } from '../hooks/useDemoNotice'
import { Avatar } from '../components/ui/Avatar'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card, SectionCard } from '../components/ui/Card'
import { NoticeBanner } from '../components/ui/NoticeBanner'

export function Profile() {
  const { notice, show, dismiss } = useDemoNotice()

  return (
    <div className="space-y-6">
      {notice ? (
        <NoticeBanner tone="info" title={notice.title} onDismiss={dismiss}>
          {notice.body}
        </NoticeBanner>
      ) : null}

      {/* Cover + identity */}
      <Card className="overflow-hidden">
        <div className="relative h-40 tm-gradient-brand">
          <div className="absolute inset-0 tm-noise opacity-30" aria-hidden />
          <div className="absolute right-6 top-6">
            <Badge className="bg-white/15 text-white ring-1 ring-white/25">
              <Sparkles className="h-3 w-3" /> Demo profile
            </Badge>
          </div>
        </div>

        <div className="px-6 pb-6">
          <div className="-mt-12 flex flex-wrap items-end justify-between gap-4">
            <div className="flex items-end gap-4">
              <div className="rounded-full border-4 border-surface">
                <Avatar name={currentUser.name} size="xl" status="online" />
              </div>
              <div className="pb-1">
                <h1 className="text-2xl font-semibold tracking-tight text-ink">{currentUser.name}</h1>
                <p className="text-sm text-ink-muted">
                  {currentUser.handle} · {currentUser.role}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 pb-1">
              <Button
                variant="outline"
                icon={<Edit3 className="h-4 w-4" />}
                onClick={() =>
                  show(
                    'Editing profiles arrives with accounts',
                    'Profile editing needs user accounts and database storage (Supabase batch). The profile you see is sample data.',
                  )
                }
              >
                Edit profile
              </Button>
              <Link to="/settings">
                <Button variant="ghost" icon={<SettingsIcon className="h-4 w-4" />}>
                  Settings
                </Button>
              </Link>
            </div>
          </div>

          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-secondary">{currentUser.bio}</p>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" /> {currentUser.location}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5" /> {currentUser.email}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" /> Joined March 2026 (demo)
            </span>
          </div>
        </div>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card className="p-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <MessageSquare className="h-4 w-4" />
          </div>
          <p className="mt-3 text-2xl font-semibold text-ink">{conversations.length}</p>
          <p className="text-xs text-ink-muted">Active conversations</p>
        </Card>
        <Card className="p-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent/10 text-accent">
            <Languages className="h-4 w-4" />
          </div>
          <p className="mt-3 text-2xl font-semibold text-ink">{translationHistory.length * 248}</p>
          <p className="text-xs text-ink-muted">Words translated (demo)</p>
        </Card>
        <Card className="p-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-success/10 text-success">
            <Phone className="h-4 w-4" />
          </div>
          <p className="mt-3 text-2xl font-semibold text-ink">{calls.length}</p>
          <p className="text-xs text-ink-muted">Calls this month</p>
        </Card>
        <Card className="p-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-warning/10 text-warning">
            <TrendingUp className="h-4 w-4" />
          </div>
          <p className="mt-3 text-2xl font-semibold text-ink">4</p>
          <p className="text-xs text-ink-muted">Languages in use</p>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Languages */}
        <SectionCard title="Languages" subtitle="How you speak and translate">
          <ul className="space-y-3">
            {currentUser.languages.map((entry) => {
              const language = languageByCode(entry.code)
              return (
                <li key={entry.code} className="flex items-center gap-3 rounded-xl border border-line px-4 py-3">
                  <span className="text-2xl leading-none">{language?.flag}</span>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-ink">
                      {language?.name}{' '}
                      <span className="font-normal text-ink-muted">· {language?.nativeName}</span>
                    </p>
                  </div>
                  <Badge
                    tone={
                      entry.level === 'Native' ? 'primary' : entry.level === 'Fluent' ? 'success' : 'neutral'
                    }
                  >
                    {entry.level}
                  </Badge>
                </li>
              )
            })}
          </ul>
          <Button
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() =>
              show(
                'Language profiles arrive with accounts',
                'Managing your language levels needs the profiles database (Supabase batch).',
              )
            }
          >
            Add a language
          </Button>
        </SectionCard>

        {/* Activity */}
        <SectionCard title="Recent activity" subtitle="Sample activity timeline">
          <ol className="relative space-y-5 border-l border-line pl-5">
            {[
              {
                title: 'Translated a message in Global Product Team',
                body: 'Chinese → English · demo translation',
                time: '18 minutes ago',
              },
              {
                title: 'Joined “Tokyo ↔ Dhaka Product Sync” room',
                body: 'Live Conversation preview · sample session',
                time: '2 hours ago',
              },
              {
                title: 'Completed a voice translation session',
                body: 'Bangla → English · simulated recording',
                time: 'Yesterday, 09:40',
              },
              {
                title: 'Updated interface theme',
                body: 'Switched to the polished dark mode',
                time: 'Yesterday, 18:12',
              },
            ].map((item) => (
              <li key={item.title} className="relative">
                <span className="absolute -left-[26px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-surface bg-primary" aria-hidden />
                <p className="text-sm font-medium text-ink">{item.title}</p>
                <p className="mt-0.5 text-xs text-ink-muted">{item.body}</p>
                <p className="mt-1 text-[10px] text-ink-muted">{item.time}</p>
              </li>
            ))}
          </ol>
        </SectionCard>
      </div>
    </div>
  )
}
