import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Images, MessageSquare, Plus, Users } from 'lucide-react'
import { contacts, groups, mediaItems } from '../lib/demo-data'
import { useDemoNotice } from '../hooks/useDemoNotice'
import { cn } from '../lib/utils'
import { Avatar } from '../components/ui/Avatar'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card, SectionCard } from '../components/ui/Card'
import { NoticeBanner } from '../components/ui/NoticeBanner'

export function Groups() {
  const [selectedId, setSelectedId] = useState(groups[0]?.id ?? '')
  const { notice, show, dismiss } = useDemoNotice()
  const selected = groups.find((group) => group.id === selectedId) ?? groups[0]
  const members = selected.memberIds
    .map((id) => contacts.find((contact) => contact.id === id))
    .filter((contact): contact is NonNullable<typeof contact> => Boolean(contact))

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Groups</h1>
          <p className="mt-1 max-w-2xl text-sm text-ink-muted">
            Spaces where multilingual teams come together — every group can auto-translate into each
            member’s language.
          </p>
        </div>
        <Button
          icon={<Plus className="h-4 w-4" />}
          onClick={() =>
            show(
              'Creating groups arrives with accounts',
              'Group creation, invites and permissions need the Supabase batch. This preview shows sample groups and the planned group experience.',
            )
          }
        >
          Create group
        </Button>
      </div>

      {notice ? (
        <NoticeBanner tone="info" title={notice.title} onDismiss={dismiss}>
          {notice.body}
        </NoticeBanner>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-[1fr_380px]">
        {/* Group list */}
        <div className="space-y-4">
          {groups.map((group) => (
            <button
              key={group.id}
              type="button"
              onClick={() => setSelectedId(group.id)}
              className={cn(
                'tm-focus flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-all duration-200',
                group.id === selectedId
                  ? 'border-primary/50 bg-primary/[0.06] shadow-soft'
                  : 'border-line bg-surface hover:-translate-y-0.5 hover:shadow-card',
              )}
            >
              <div
                className={cn(
                  'flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white',
                  group.tint,
                )}
              >
                <Users className="h-6 w-6" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate text-sm font-semibold text-ink">{group.name}</p>
                  <Badge tone="neutral" className="text-[9px]">
                    {group.memberIds.length + 1} members
                  </Badge>
                </div>
                <p className="mt-0.5 line-clamp-1 text-xs text-ink-muted">{group.description}</p>
                <div className="mt-2 flex items-center gap-3 text-[10px] text-ink-muted">
                  <span className="inline-flex items-center gap-1">
                    <MessageSquare className="h-3 w-3" /> Active {group.lastActive}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Images className="h-3 w-3" /> {group.sharedMedia} files
                  </span>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-ink-muted" />
            </button>
          ))}
        </div>

        {/* Group detail */}
        <div className="space-y-4">
          <Card className="overflow-hidden">
            <div className={cn('relative h-28 bg-gradient-to-br', selected.tint)}>
              <div className="absolute inset-0 tm-noise opacity-30" aria-hidden />
              <div className="absolute -bottom-7 left-5">
                <div className="rounded-2xl border-4 border-surface bg-surface">
                  <Avatar name={selected.name} size="lg" />
                </div>
              </div>
            </div>
            <div className="px-5 pb-5 pt-10">
              <h2 className="text-base font-semibold text-ink">{selected.name}</h2>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">{selected.description}</p>

              <div className="mt-4 flex flex-wrap gap-2">
                <Link to="/messages">
                  <Button size="sm" icon={<MessageSquare className="h-3.5 w-3.5" />}>
                    Open group chat
                  </Button>
                </Link>
                <Button
                  size="sm"
                  variant="outline"
                  icon={<Plus className="h-3.5 w-3.5" />}
                  onClick={() =>
                    show(
                      'Invite links arrive with accounts',
                      'Sharing group invites needs user accounts (Supabase batch).',
                    )
                  }
                >
                  Invite people
                </Button>
              </div>
            </div>
          </Card>

          <SectionCard title="Members" subtitle={`${members.length + 1} people in this group`} flush>
            <ul className="divide-y divide-line/70">
              <li className="flex items-center gap-3 px-5 py-3">
                <Avatar name="Tanvir Ahmed" size="sm" status="online" />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-ink">Tanvir Ahmed (You)</p>
                  <p className="text-[11px] text-ink-muted">Admin · Bangla, English</p>
                </div>
                <Badge tone="primary" className="text-[9px]">You</Badge>
              </li>
              {members.map((member) => (
                <li key={member.id} className="flex items-center gap-3 px-5 py-3">
                  <Avatar name={member.name} size="sm" status={member.status} />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-ink">{member.name}</p>
                    <p className="text-[11px] text-ink-muted">{member.role}</p>
                  </div>
                  <Badge tone="neutral" className="text-[9px]">{member.location.split(', ')[1]}</Badge>
                </li>
              ))}
            </ul>
          </SectionCard>

          <SectionCard title="Shared media" subtitle="Recent files from this group" flush>
            <div className="grid grid-cols-3 gap-2 px-5 pb-5">
              {mediaItems.slice(0, 3).map((item) => (
                <div key={item.id} className="space-y-1">
                  <div className={cn('flex aspect-square items-center justify-center rounded-xl bg-gradient-to-br', item.tint)}>
                    <Images className="h-5 w-5 text-white/80" />
                  </div>
                  <p className="truncate text-[9px] text-ink-muted">{item.name}</p>
                </div>
              ))}
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  )
}
