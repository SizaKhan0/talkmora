import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MessageCircle, Plus, Users } from 'lucide-react'
import { contacts, groups as initialGroups, type DemoGroup } from '../lib/demo-data'
import { cn } from '../lib/utils'
import { PageFrame } from '../components/PageFrame'
import { Avatar } from '../components/ui/Avatar'
import { Button } from '../components/ui/Button'
import { IconButton } from '../components/ui/IconButton'
import { Modal } from '../components/ui/Modal'
import { showToast } from '../components/ui/Toast'

export function Groups() {
  const [groups, setGroups] = useState<DemoGroup[]>(initialGroups)
  const [createOpen, setCreateOpen] = useState(false)
  const navigate = useNavigate()

  return (
    <PageFrame
      title="Groups"
      description="Spaces where your multilingual circles come together."
      actions={
        <Button size="sm" icon={<Plus className="h-4 w-4" />} onClick={() => setCreateOpen(true)}>
          Create group
        </Button>
      }
    >
      <ul className="space-y-2">
        {groups.map((group) => (
          <li
            key={group.id}
            className="flex items-center gap-3 rounded-2xl border border-line px-4 py-3.5"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
              <Users className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-ink">{group.name}</p>
              <p className="truncate text-xs text-ink-muted">{group.description}</p>
              <p className="mt-0.5 text-[11px] text-ink-muted">
                {group.memberCount} members · active {group.lastActive}
              </p>
            </div>
            <IconButton
              label={`Open ${group.name} chat`}
              icon={<MessageCircle className="h-4 w-4" />}
              variant="outline"
              size="sm"
              onClick={() => navigate('/', { state: { openChatWith: group.name } })}
            />
          </li>
        ))}
      </ul>

      <CreateGroupModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreate={(name, members) => {
          const created: DemoGroup = {
            id: `g-${Date.now()}`,
            name,
            description: 'Demo group created in this browser session — not synced to an account yet.',
            memberCount: members.length + 1,
            lastActive: 'Just now',
            conversationId: '',
          }
          setGroups((list) => [created, ...list])
          setCreateOpen(false)
          showToast(
            'Demo group created locally',
            `“${name}” with ${members.length} members exists in this session only. Group sync arrives with the Supabase batch.`,
          )
        }}
      />
    </PageFrame>
  )
}

function CreateGroupModal({
  open,
  onClose,
  onCreate,
}: {
  open: boolean
  onClose: () => void
  onCreate: (name: string, members: string[]) => void
}) {
  const [name, setName] = useState('')
  const [selected, setSelected] = useState<Set<string>>(new Set())

  function toggle(id: string) {
    setSelected((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <Modal open={open} onClose={onClose} title="Create group" subtitle="Pick a name and add people">
      <label className="mb-1 block text-xs font-medium text-ink-secondary" htmlFor="group-name">
        Group name
      </label>
      <input
        id="group-name"
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="e.g. Weekend Trip"
        className="tm-input mb-4"
      />

      <p className="mb-2 text-xs font-medium text-ink-secondary">Members</p>
      <ul className="mb-4 max-h-56 overflow-y-auto rounded-xl border border-line">
        {contacts.slice(0, 7).map((contact) => (
          <li key={contact.id}>
            <button
              type="button"
              onClick={() => toggle(contact.id)}
              className={cn(
                'tm-focus flex w-full items-center gap-2.5 px-3 py-2 text-left transition-colors',
                selected.has(contact.id) ? 'bg-primary-soft' : 'hover:bg-ink/[0.04]',
              )}
            >
              <Avatar name={contact.name} size="xs" />
              <span className="flex-1 truncate text-sm text-ink">{contact.name}</span>
              <span
                className={cn(
                  'flex h-[18px] w-[18px] items-center justify-center rounded-full border text-[10px]',
                  selected.has(contact.id)
                    ? 'border-primary bg-primary text-primary-fg'
                    : 'border-line text-transparent',
                )}
              >
                ✓
              </span>
            </button>
          </li>
        ))}
      </ul>

      <Button
        fullWidth
        disabled={!name.trim() || selected.size === 0}
        onClick={() => onCreate(name.trim(), Array.from(selected))}
      >
        Create demo group
      </Button>
    </Modal>
  )
}
