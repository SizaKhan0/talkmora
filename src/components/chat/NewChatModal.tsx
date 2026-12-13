import { useEffect, useMemo, useState } from 'react'
import { Loader2, MessageCircle, Search } from 'lucide-react'
import { contacts, type DemoContact } from '../../lib/demo-data'
import type { ChatContact } from '../../lib/chat-types'
import { useAuth } from '../../lib/auth'
import { searchPeople } from '../../lib/db'
import { Avatar } from '../ui/Avatar'
import { Modal } from '../ui/Modal'
import { SearchInput } from '../ui/SearchInput'

interface NewChatModalProps {
  open: boolean
  onClose: () => void
  onSelect: (contact: DemoContact) => void
}

/** Contact picker opened by the "new chat" button. */
export function NewChatModal({ open, onClose, onSelect }: NewChatModalProps) {
  const { mode, user } = useAuth()
  const live = mode === 'live' && Boolean(user)
  const [search, setSearch] = useState('')
  const [people, setPeople] = useState<ChatContact[]>([])
  const [searching, setSearching] = useState(false)
  const [searchError, setSearchError] = useState<string | null>(null)

  // Live mode: search real profiles (debounced).
  useEffect(() => {
    if (!live || !open || !user) return undefined
    let cancelled = false
    setSearching(true)
    setSearchError(null)
    const timer = window.setTimeout(async () => {
      const result = await searchPeople(search, user.id)
      if (cancelled) return
      setSearching(false)
      if (!result.ok) {
        setSearchError(result.message)
        setPeople([])
        return
      }
      setPeople(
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
  }, [live, open, user, search])

  const filtered = useMemo(() => {
    if (live) return people
    const query = search.trim().toLowerCase()
    if (!query) return contacts
    return contacts.filter(
      (contact) =>
        contact.name.toLowerCase().includes(query) ||
        contact.location.toLowerCase().includes(query) ||
        contact.role.toLowerCase().includes(query),
    )
  }, [live, people, search])

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="New chat"
      subtitle={live ? 'Find someone on TalkMora by name or username' : 'Pick a contact to start a conversation'}
    >
      <SearchInput
        value={search}
        onChange={setSearch}
        placeholder={live ? 'Search people by name or @username...' : 'Search contacts...'}
        aria-label="Search contacts"
        className="mb-3"
      />

      <ul className="-mx-2">
        {live && searching ? (
          <li className="flex items-center justify-center gap-2 px-2 py-8 text-sm text-ink-muted">
            <Loader2 className="h-4 w-4 animate-spin" /> Searching TalkMora members…
          </li>
        ) : live && searchError ? (
          <li className="px-2 py-8 text-center text-sm text-accent-strong">{searchError}</li>
        ) : filtered.length === 0 ? (
          <li className="px-2 py-8 text-center text-sm text-ink-muted">
            {live ? (
              <>
                <Search className="mx-auto mb-2 h-5 w-5 text-ink-muted" />
                No members match “{search}”. Invite friends to join TalkMora!
              </>
            ) : (
              `No contacts match “${search}”.`
            )}
          </li>
        ) : (
          filtered.map((contact) => (
            <li key={contact.id}>
              <button
                type="button"
                onClick={() => onSelect(contact)}
                className="tm-focus flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left transition-colors hover:bg-ink/[0.05]"
              >
                <Avatar name={contact.name} photo={contact.photoUrl ?? undefined} size="sm" status={contact.status} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink">{contact.name}</p>
                  <p className="truncate text-xs text-ink-muted">
                    {contact.role}
                    {contact.location ? ` · ${contact.location}` : ''}
                  </p>
                </div>
                <MessageCircle className="h-4 w-4 shrink-0 text-ink-muted" />
              </button>
            </li>
          ))
        )}
      </ul>
    </Modal>
  )
}
