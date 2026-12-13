import { useState } from 'react'
import { Phone, PhoneIncoming, PhoneMissed, PhoneOutgoing, PhoneCall, Video } from 'lucide-react'
import { calls } from '../lib/demo-data'
import { cn } from '../lib/utils'
import { PageFrame } from '../components/PageFrame'
import { Avatar } from '../components/ui/Avatar'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { IconButton } from '../components/ui/IconButton'
import { NoticeBanner } from '../components/ui/NoticeBanner'
import { SearchInput } from '../components/ui/SearchInput'
import { showToast } from '../components/ui/Toast'

const DIRECTION_META = {
  incoming: { icon: PhoneIncoming, label: 'Incoming', tone: 'text-accent-strong' },
  outgoing: { icon: PhoneOutgoing, label: 'Outgoing', tone: 'text-primary' },
  missed: { icon: PhoneMissed, label: 'Missed', tone: 'text-slate' },
} as const

export function Calls() {
  const [search, setSearch] = useState('')

  const filtered = calls.filter((call) => {
    const query = search.trim().toLowerCase()
    if (!query) return true
    return call.name.toLowerCase().includes(query)
  })

  function callNotice(name: string, type: string) {
    showToast(
      'Calls are a preview',
      `Starting a ${type} call with ${name} requires LiveKit, which is not connected yet. Nothing is dialed from this screen.`,
    )
  }

  return (
    <PageFrame
      title="Calls"
      description="Audio and video call history — with translated captions planned for every call."
      actions={
        <Button
          size="sm"
          icon={<PhoneCall className="h-4 w-4" />}
          onClick={() => callNotice('a contact', 'audio')}
        >
          New call
        </Button>
      }
    >
      <div className="space-y-4">
        <NoticeBanner tone="info" title="Calling is not connected yet">
          The call interface is a preview. Calls will run on LiveKit (a later batch) — buttons here show
          this notice instead of pretending to dial.
        </NoticeBanner>

        <SearchInput value={search} onChange={setSearch} placeholder="Search call history..." aria-label="Search calls" />

        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line">
          {filtered.length === 0 ? (
            <li className="px-4 py-10 text-center text-sm text-ink-muted">No calls match “{search}”.</li>
          ) : (
            filtered.map((call) => {
              const meta = DIRECTION_META[call.direction]
              return (
                <li key={call.id} className="flex items-center gap-3 px-4 py-3">
                  <Avatar name={call.name} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-semibold text-ink">{call.name}</p>
                      {call.direction === 'missed' ? (
                        <Badge tone="danger" className="text-[8px]">Missed</Badge>
                      ) : null}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[11px] text-ink-muted">
                      <span className={cn('inline-flex items-center gap-1', meta.tone)}>
                        <meta.icon className="h-3.5 w-3.5" />
                        {meta.label}
                      </span>
                      <span>· {call.type === 'video' ? 'Video' : 'Audio'}</span>
                      <span>· {call.duration}</span>
                      <span>· {call.time}</span>
                    </div>
                  </div>
                  <IconButton
                    label={`Audio call ${call.name}`}
                    icon={<Phone className="h-4 w-4" />}
                    variant="outline"
                    size="sm"
                    onClick={() => callNotice(call.name, 'audio')}
                  />
                  <IconButton
                    label={`Video call ${call.name}`}
                    icon={<Video className="h-4 w-4" />}
                    variant="outline"
                    size="sm"
                    onClick={() => callNotice(call.name, 'video')}
                  />
                </li>
              )
            })
          )}
        </ul>
      </div>
    </PageFrame>
  )
}
