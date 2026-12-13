import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Loader2, MessageCircle, Plus, Users } from 'lucide-react'
import { groups as initialGroups, contacts as demoContacts, type DemoGroup } from '../lib/demo-data'
import { useAuth } from '../lib/auth'
import { createGroupConversation, fetchContacts, fetchGroups } from '../lib/db'
import { cn } from '../lib/utils'
import { PageFrame } from '../components/PageFrame'
import { Avatar } from '../components/ui/Avatar'
import { Button } from '../components/ui/Button'
import { IconButton } from '../components/ui/IconButton'
import { Modal } from '../components/ui/Modal'
import { showToast } from '../components/ui/Toast'

export function Groups() {
  const { mode, user } = useAuth()
  const live = mode === 'live' && Boolean(user)
  const [groups, setGroups] = useState<DemoGroup[]>(live ? [] : initialGroups)
  const [loading, setLoading] = useState(live)
  const [createOpen, setCreateOpen] = useState(false)
  const navigate = useNavigate()

  const refresh = useCallback(async () => {
    if (!user) return
    const result = await fetchGroups(user.id)
    setLoading(false)
    if (result.ok) setGroups(result.data)
    else showToast('Could not load groups', result.message)
  }, [user])

  useEffect(() => {
    if (live) void refresh()
  }, [live, refresh])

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
        {loading ? (
          <li className="flex items-center justify-center gap-2 rounded-2xl border border-line px-4 py-10 text-sm text-ink-muted">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading groups…
          </li>
        ) : groups.length === 0 ? (
          <li className="rounded-2xl border border-line px-4 py-10 text-center text-sm text-ink-muted">
            {live
              ? 'No groups yet — create one to bring your circles together.'
              : 'No groups to show.'}
          </li>
        ) : (
          groups.map((group) => (
            <li
              key={group.id}
              className="flex items-center gap-3 rounded-2xl border border-line px-4 py-3.5"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
                <Users className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink">{group.name}</p>
                <p className="truncate text-xs text-ink-muted">
                  {group.description || (live ? 'No description yet' : '')}
                </p>
                <p className="mt-0.5 text-[11px] text-ink-muted">
                  {group.memberCount} member{group.memberCount === 1 ? '' : 's'} · active {group.lastActive}
                </p>
              </div>
              <IconButton
                label={`Open ${group.name} chat`}
                icon={<MessageCircle className="h-4 w-4" />}
                variant="outline"
                size="sm"
                onClick={() =>
                  live && group.conversationId
                    ? navigate('/', { state: { openConversationId: group.conversationId } })
                    : navigate('/', { state: { openChatWith: group.name } })
                }
              />
            </li>
          ))
        )}
      </ul>

      <CreateGroupModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        live={live}
        meId={user?.id ?? ''}
        onCreate={async (name, description, memberIds) => {
          if (live && user) {
            const result = await createGroupConversation(user.id, name, description, memberIds)
            if (!result.ok) {
              showToast('Could not create group', result.message)
              return
            }
            setCreateOpen(false)
            await refresh()
            showToast('Group created', `“${name}” is ready — open it from your chats.`)
            navigate('/', { state: { openConversationId: result.data } })
            return
          }
          const created: DemoGroup = {
            id: `g-${Date.now()}`,
            name,
            description: 'Demo group created in this browser session — not synced to an account.',
            memberCount: memberIds.length + 1,
            lastActive: 'Just now',
            conversationId: '',
          }
          setGroups((list) => [created, ...list])
          setCreateOpen(false)
          showToast(
            'Demo group created locally',
            `“${name}” with ${memberIds.length} members exists in this session only.`,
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
  live,
  meId,
}: {
  open: boolean
  onClose: () => void
  onCreate: (name: string, description: string, memberIds: string[]) => void | Promise<void>
  live: boolean
  meId: string
}) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [people, setPeople] = useState<{ id: string; name: string }[]>([])
  const [loadingPeople, setLoadingPeople] = useState(false)

  useEffect(() => {
    if (!open) return
    setName('')
    setDescription('')
    setSelected(new Set())
    if (!live) {
      setPeople(demoContacts.slice(0, 7).map((contact) => ({ id: contact.id, name: contact.name })))
      return
    }
    let cancelled = false
    setLoadingPeople(true)
    void (async () => {
      const result = await fetchContacts(meId)
      if (cancelled) return
      setLoadingPeople(false)
      if (result.ok) {
        setPeople(result.data.map((contact) => ({ id: contact.userId ?? contact.id, name: contact.name })))
      }
    })()
    return () => {
      cancelled = true
    }
  }, [open, live, meId])

  function toggle(id: string) {
    setSelected((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Create group"
      subtitle={live ? 'Name your group and add people from your contacts' : 'Pick a name and add people'}
    >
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

      {live ? (
        <>
          <label className="mb-1 block text-xs font-medium text-ink-secondary" htmlFor="group-desc">
            Description <span className="text-ink-muted">(optional)</span>
          </label>
          <input
            id="group-desc"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="What is this group about?"
            className="tm-input mb-4"
          />
        </>
      ) : null}

      <p className="mb-2 text-xs font-medium text-ink-secondary">Members</p>
      <ul className="mb-4 max-h-56 overflow-y-auto rounded-xl border border-line">
        {loadingPeople ? (
          <li className="flex items-center justify-center gap-2 px-3 py-6 text-sm text-ink-muted">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading contacts…
          </li>
        ) : people.length === 0 ? (
          <li className="px-3 py-6 text-center text-sm text-ink-muted">
            {live ? 'Add contacts first, then create a group with them.' : 'No contacts available.'}
          </li>
        ) : (
          people.map((person) => (
            <li key={person.id}>
              <button
                type="button"
                onClick={() => toggle(person.id)}
                className={cn(
                  'tm-focus flex w-full items-center gap-2.5 px-3 py-2 text-left transition-colors',
                  selected.has(person.id) ? 'bg-primary-soft' : 'hover:bg-ink/[0.04]',
                )}
              >
                <Avatar name={person.name} size="xs" />
                <span className="flex-1 truncate text-sm text-ink">{person.name}</span>
                <span
                  className={cn(
                    'flex h-[18px] w-[18px] items-center justify-center rounded-full border text-[10px]',
                    selected.has(person.id)
                      ? 'border-primary bg-primary text-primary-fg'
                      : 'border-line text-transparent',
                  )}
                >
                  ✓
                </span>
              </button>
            </li>
          ))
        )}
      </ul>

      <Button
        fullWidth
        disabled={!name.trim() || selected.size === 0}
        onClick={() => void onCreate(name.trim(), description.trim(), Array.from(selected))}
      >
        {live ? 'Create group' : 'Create demo group'}
      </Button>
    </Modal>
  )
}
