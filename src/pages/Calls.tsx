import { useState } from 'react'
import {
  Phone,
  PhoneIncoming,
  PhoneMissed,
  PhoneOutgoing,
  PhoneCall,
  Video,
  Search,
} from 'lucide-react'
import { calls, contacts } from '../lib/demo-data'
import { useDemoNotice } from '../hooks/useDemoNotice'
import { cn } from '../lib/utils'
import { Avatar } from '../components/ui/Avatar'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card, SectionCard } from '../components/ui/Card'
import { IconButton } from '../components/ui/IconButton'
import { NoticeBanner } from '../components/ui/NoticeBanner'
import { SearchInput } from '../components/ui/SearchInput'
import { Tabs } from '../components/ui/Tabs'

type CallFilter = 'all' | 'missed'

const DIRECTION_META = {
  incoming: { icon: PhoneIncoming, label: 'Incoming', tone: 'text-success' },
  outgoing: { icon: PhoneOutgoing, label: 'Outgoing', tone: 'text-primary' },
  missed: { icon: PhoneMissed, label: 'Missed', tone: 'text-danger' },
} as const

export function Calls() {
  const [filter, setFilter] = useState<CallFilter>('all')
  const [search, setSearch] = useState('')
  const { notice, show, dismiss } = useDemoNotice()

  const filtered = calls.filter((call) => {
    if (filter === 'missed' && call.direction !== 'missed') return false
    const contact = contacts.find((c) => c.id === call.contactId)
    if (!search.trim()) return true
    return contact?.name.toLowerCase().includes(search.trim().toLowerCase()) ?? false
  })

  const missedCount = calls.filter((call) => call.direction === 'missed').length

  function callNotice(name: string, type: string) {
    show(
      'Calls are a preview',
      `Starting a ${type} call with ${name} requires LiveKit, which is not connected yet. The call UI (in-call controls, captions, translations) arrives in a later batch — nothing is dialed from this screen.`,
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Calls</h1>
          <p className="mt-1 max-w-2xl text-sm text-ink-muted">
            Audio and video call history across time zones — with live translation planned for every
            call.
          </p>
        </div>
        <Button
          icon={<PhoneCall className="h-4 w-4" />}
          onClick={() => callNotice('a contact', 'audio')}
        >
          New call
        </Button>
      </div>

      <NoticeBanner tone="info" title="Calling is not connected yet">
        This batch delivers the interface only. Calls will use LiveKit (Settings → Integrations) with
        translated captions — until then, call buttons show this notice instead of pretending to dial.
      </NoticeBanner>

      {notice ? (
        <NoticeBanner tone="warning" title={notice.title} onDismiss={dismiss}>
          {notice.body}
        </NoticeBanner>
      ) : null}

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card className="p-5">
          <p className="text-xs font-medium text-ink-muted">Total calls (demo)</p>
          <p className="mt-2 text-2xl font-semibold text-ink">{calls.length}</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-medium text-ink-muted">Missed</p>
          <p className="mt-2 text-2xl font-semibold text-danger">{missedCount}</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-medium text-ink-muted">Talk time</p>
          <p className="mt-2 text-2xl font-semibold text-ink">2h 24m</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-medium text-ink-muted">Languages on calls</p>
          <p className="mt-2 text-2xl font-semibold text-ink">4</p>
        </Card>
      </div>

      <SectionCard
        title="Call history"
        subtitle="Demo call log"
        flush
        className="overflow-visible"
        action={
          <Tabs
            className="border-0"
            value={filter}
            onChange={(id) => setFilter(id as CallFilter)}
            tabs={[
              { id: 'all', label: 'All' },
              { id: 'missed', label: 'Missed', count: missedCount },
            ]}
          />
        }
      >
        <div className="px-5 pb-3">
          <SearchInput value={search} onChange={setSearch} placeholder="Search call history…" aria-label="Search calls" />
        </div>

        <ul className="divide-y divide-line/70">
          {filtered.length === 0 ? (
            <li className="px-5 py-12 text-center text-xs text-ink-muted">No calls match your filters.</li>
          ) : (
            filtered.map((call) => {
              const contact = contacts.find((c) => c.id === call.contactId)
              const meta = DIRECTION_META[call.direction]
              return (
                <li key={call.id} className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-ink/[0.03]">
                  <Avatar name={contact?.name ?? 'Unknown'} size="md" status={contact?.status} />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-semibold text-ink">{contact?.name}</p>
                      {call.direction === 'missed' ? (
                        <Badge tone="danger" className="text-[9px]">Missed</Badge>
                      ) : null}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-ink-muted">
                      <span className={cn('inline-flex items-center gap-1', meta.tone)}>
                        <meta.icon className="h-3.5 w-3.5" />
                        {meta.label}
                      </span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1">
                        {call.type === 'video' ? <Video className="h-3.5 w-3.5" /> : <Phone className="h-3.5 w-3.5" />}
                        {call.type === 'video' ? 'Video' : 'Audio'}
                      </span>
                      <span>·</span>
                      <span>{call.duration}</span>
                      <span>·</span>
                      <span>{call.time}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <IconButton
                      label={`Audio call ${contact?.name}`}
                      icon={<Phone className="h-4 w-4" />}
                      variant="outline"
                      size="sm"
                      onClick={() => callNotice(contact?.name ?? 'contact', 'audio')}
                    />
                    <IconButton
                      label={`Video call ${contact?.name}`}
                      icon={<Video className="h-4 w-4" />}
                      variant="outline"
                      size="sm"
                      onClick={() => callNotice(contact?.name ?? 'contact', 'video')}
                    />
                  </div>
                </li>
              )
            })
          )}
        </ul>
      </SectionCard>

      <Card className="flex items-center gap-4 border-dashed p-5">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Search className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-semibold text-ink">Scheduled calls & calendar sync</p>
          <p className="mt-0.5 text-xs text-ink-muted">
            Coming in a later batch — schedule calls across time zones with automatic language pairing.
          </p>
        </div>
      </Card>
    </div>
  )
}
