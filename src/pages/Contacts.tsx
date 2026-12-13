import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Loader2, MessageCircle, Phone, Star, Trash2, UserPlus } from 'lucide-react'
import { contacts as demoContacts } from '../lib/demo-data'
import type { ChatContact } from '../lib/chat-types'
import { languageLabel } from '../lib/languages'
import { useAuth } from '../lib/auth'
import {
  addContact,
  fetchContacts,
  removeContact,
  searchPeople,
  setContactFavorite,
} from '../lib/db'
import { PageFrame } from '../components/PageFrame'
import { Avatar } from '../components/ui/Avatar'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { IconButton } from '../components/ui/IconButton'
import { Modal } from '../components/ui/Modal'
import { SearchInput } from '../components/ui/SearchInput'
import { showToast } from '../components/ui/Toast'
import { cn } from '../lib/utils'

export function Contacts() {
  const { mode, user } = useAuth()
  const live = mode === 'live' && Boolean(user)
  const [search, setSearch] = useState('')
  const [list, setList] = useState<ChatContact[]>(live ? [] : demoContacts)
  const [loading, setLoading] = useState(live)
  const [addOpen, setAddOpen] = useState(false)
  const navigate = useNavigate()

  const refresh = useCallback(async () => {
    if (!user) return
    const result = await fetchContacts(user.id)
    setLoading(false)
    if (result.ok) setList(result.data)
    else showToast('Could not load contacts', result.message)
  }, [user])

  useEffect(() => {
    if (live) void refresh()
  }, [live, refresh])

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return list
    return list.filter(
      (contact) =>
        contact.name.toLowerCase().includes(query) ||
        contact.location.toLowerCase().includes(query) ||
        contact.role.toLowerCase().includes(query),
    )
  }, [list, search])

  function callNotice(name: string) {
    showToast(
      'Calls are not connected yet',
      `Audio and video calls with ${name} arrive with the calling batch. Nothing is dialed from this screen.`,
    )
  }

  return (
    <PageFrame
      title="Contacts"
      description="Your global network — message anyone in any language."
      actions={
        live ? (
          <Button size="sm" icon={<UserPlus className="h-4 w-4" />} onClick={() => setAddOpen(true)}>
            Add contact
          </Button>
        ) : undefined
      }
    >
      <div className="space-y-4">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search contacts..."
          aria-label="Search contacts"
        />

        {live ? (
          <p className="text-[11px] text-ink-muted">
            Contacts are stored in your TalkMora account — only you can see this list.
          </p>
        ) : null}

        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line">
          {loading ? (
            <li className="flex items-center justify-center gap-2 px-4 py-10 text-sm text-ink-muted">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading contacts…
            </li>
          ) : filtered.length === 0 ? (
            <li className="px-4 py-10 text-center text-sm text-ink-muted">
              {live
                ? 'No contacts yet — add someone to start building your network.'
                : `No contacts match “${search}”.`}
            </li>
          ) : (
            filtered.map((contact) => (
              <li key={contact.id} className="flex items-center gap-3 px-4 py-3">
                <Avatar name={contact.name} photo={contact.photoUrl ?? undefined} size="md" status={contact.status} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-sm font-semibold text-ink">{contact.name}</p>
                    {contact.favorite ? <Star className="h-3.5 w-3.5 shrink-0 text-accent-strong" aria-label="Favorite" /> : null}
                  </div>
                  <p className="truncate text-xs text-ink-muted">
                    {contact.role}
                    {contact.location ? ` · ${contact.location}` : ''}
                    {` · ${contact.lastSeen}`}
                  </p>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {contact.languages.map((code) => (
                      <Badge key={code} tone="primary" className="text-[8px]">
                        {languageLabel(code)}
                      </Badge>
                    ))}
                  </div>
                </div>
                {live ? (
                  <IconButton
                    label={contact.favorite ? `Remove ${contact.name} from favorites` : `Mark ${contact.name} as favorite`}
                    icon={<Star className={cn('h-4 w-4', contact.favorite && 'fill-current text-accent-strong')} />}
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      if (!user || contact.userId == null) return
                      const result = await setContactFavorite(user.id, contact.userId, !contact.favorite)
                      if (!result.ok) showToast('Could not update favorite', result.message)
                      else void refresh()
                    }}
                  />
                ) : null}
                <IconButton
                  label={`Message ${contact.name}`}
                  icon={<MessageCircle className="h-4 w-4" />}
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    live && contact.userId
                      ? navigate('/', { state: { openChatWithUserId: contact.userId } })
                      : navigate('/', { state: { openChatWith: contact.name } })
                  }
                />
                <IconButton
                  label={`Call ${contact.name} (not connected)`}
                  icon={<Phone className="h-4 w-4" />}
                  variant="outline"
                  size="sm"
                  onClick={() => callNotice(contact.name)}
                />
                {live ? (
                  <IconButton
                    label={`Remove ${contact.name}`}
                    icon={<Trash2 className="h-4 w-4" />}
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      if (!user || contact.userId == null) return
                      const result = await removeContact(user.id, contact.userId)
                      if (!result.ok) showToast('Could not remove contact', result.message)
                      else void refresh()
                    }}
                  />
                ) : null}
              </li>
            ))
          )}
        </ul>
      </div>

      {live && user ? (
        <AddContactModal
          open={addOpen}
          meId={user.id}
          onClose={() => setAddOpen(false)}
          onAdded={() => {
            setAddOpen(false)
            void refresh()
          }}
        />
      ) : null}
    </PageFrame>
  )
}

function AddContactModal({
  open,
  meId,
  onClose,
  onAdded,
}: {
  open: boolean
  meId: string
  onClose: () => void
  onAdded: () => void
}) {
  const [search, setSearch] = useState('')
  const [results, setResults] = useState<ChatContact[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return undefined
    let cancelled = false
    setBusy(true)
    setError(null)
    const timer = window.setTimeout(async () => {
      const result = await searchPeople(search, meId)
      if (cancelled) return
      setBusy(false)
      if (!result.ok) {
        setError(result.message)
        return
      }
      setResults(
        result.data.map((person) => ({
          id: person.id,
          userId: person.id,
          name: person.displayName || person.username || 'Member',
          role: person.username ? `@${person.username}` : '',
          location: person.country ?? '',
          languages: [person.preferredLanguage],
          status: (person.onlineStatus as ChatContact['status']) ?? 'offline',
          lastSeen: person.onlineStatus === 'online' ? 'online' : 'offline',
          username: person.username ?? undefined,
          photoUrl: person.photoUrl,
        })),
      )
    }, 250)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [open, search, meId])

  return (
    <Modal open={open} onClose={onClose} title="Add contact" subtitle="Find TalkMora members by name or username">
      <SearchInput
        value={search}
        onChange={setSearch}
        placeholder="Search people..."
        aria-label="Search people"
        className="mb-3"
      />
      <ul className="-mx-2 max-h-72 overflow-y-auto">
        {busy ? (
          <li className="flex items-center justify-center gap-2 px-2 py-8 text-sm text-ink-muted">
            <Loader2 className="h-4 w-4 animate-spin" /> Searching…
          </li>
        ) : error ? (
          <li className="px-2 py-8 text-center text-sm text-accent-strong">{error}</li>
        ) : results.length === 0 ? (
          <li className="px-2 py-8 text-center text-sm text-ink-muted">No members found.</li>
        ) : (
          results.map((person) => (
            <li key={person.id}>
              <div className="flex items-center gap-3 rounded-xl px-2 py-2.5">
                <Avatar name={person.name} photo={person.photoUrl ?? undefined} size="sm" status={person.status} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink">{person.name}</p>
                  <p className="truncate text-xs text-ink-muted">{person.role}</p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    const result = await addContact(meId, person.id)
                    if (!result.ok) {
                      showToast(
                        'Could not add contact',
                        result.message.includes('duplicate')
                          ? `${person.name} is already in your contacts.`
                          : result.message,
                      )
                      return
                    }
                    onAdded()
                  }}
                >
                  Add
                </Button>
              </div>
            </li>
          ))
        )}
      </ul>
    </Modal>
  )
}
