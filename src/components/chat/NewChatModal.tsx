import { useMemo, useState } from 'react'
import { MessageCircle } from 'lucide-react'
import { contacts, type DemoContact } from '../../lib/demo-data'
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
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return contacts
    return contacts.filter(
      (contact) =>
        contact.name.toLowerCase().includes(query) ||
        contact.location.toLowerCase().includes(query) ||
        contact.role.toLowerCase().includes(query),
    )
  }, [search])

  return (
    <Modal open={open} onClose={onClose} title="New chat" subtitle="Pick a contact to start a conversation">
      <SearchInput
        value={search}
        onChange={setSearch}
        placeholder="Search contacts..."
        aria-label="Search contacts"
        className="mb-3"
      />

      <ul className="-mx-2">
        {filtered.length === 0 ? (
          <li className="px-2 py-8 text-center text-sm text-ink-muted">No contacts match “{search}”.</li>
        ) : (
          filtered.map((contact) => (
            <li key={contact.id}>
              <button
                type="button"
                onClick={() => onSelect(contact)}
                className="tm-focus flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left transition-colors hover:bg-ink/[0.05]"
              >
                <Avatar name={contact.name} size="sm" status={contact.status} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink">{contact.name}</p>
                  <p className="truncate text-xs text-ink-muted">
                    {contact.role} · {contact.location}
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
