import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MessageCircle, Phone } from 'lucide-react'
import { contacts } from '../lib/demo-data'
import { languageLabel } from '../lib/languages'
import { PageFrame } from '../components/PageFrame'
import { Avatar } from '../components/ui/Avatar'
import { Badge } from '../components/ui/Badge'
import { IconButton } from '../components/ui/IconButton'
import { SearchInput } from '../components/ui/SearchInput'
import { showToast } from '../components/ui/Toast'

export function Contacts() {
  const [search, setSearch] = useState('')
  const navigate = useNavigate()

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
    <PageFrame title="Contacts" description="Your global network — message anyone in any language.">
      <div className="space-y-4">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search contacts..."
          aria-label="Search contacts"
        />

        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line">
          {filtered.length === 0 ? (
            <li className="px-4 py-10 text-center text-sm text-ink-muted">No contacts match “{search}”.</li>
          ) : (
            filtered.map((contact) => (
              <li key={contact.id} className="flex items-center gap-3 px-4 py-3">
                <Avatar name={contact.name} size="md" status={contact.status} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink">{contact.name}</p>
                  <p className="truncate text-xs text-ink-muted">
                    {contact.role} · {contact.location} · {contact.lastSeen}
                  </p>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {contact.languages.map((code) => (
                      <Badge key={code} tone="primary" className="text-[8px]">
                        {languageLabel(code)}
                      </Badge>
                    ))}
                  </div>
                </div>
                <IconButton
                  label={`Message ${contact.name}`}
                  icon={<MessageCircle className="h-4 w-4" />}
                  variant="outline"
                  size="sm"
                  onClick={() => navigate('/', { state: { openChatWith: contact.name } })}
                />
                <IconButton
                  label={`Call ${contact.name} (preview)`}
                  icon={<Phone className="h-4 w-4" />}
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    showToast(
                      'Calls are a preview',
                      `Audio and video calls with ${contact.name} arrive with the LiveKit batch. Nothing is dialed from this screen.`,
                    )
                  }
                />
              </li>
            ))
          )}
        </ul>
      </div>
    </PageFrame>
  )
}
