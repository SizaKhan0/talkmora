import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, MapPin, MessageSquare, Phone, Star, UserPlus, Users } from 'lucide-react'
import { contacts } from '../lib/demo-data'
import { languageLabel } from '../lib/languages'
import { useDemoNotice } from '../hooks/useDemoNotice'
import { cn } from '../lib/utils'
import { Avatar } from '../components/ui/Avatar'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { IconButton } from '../components/ui/IconButton'
import { NoticeBanner } from '../components/ui/NoticeBanner'
import { SearchInput } from '../components/ui/SearchInput'
import { Tabs } from '../components/ui/Tabs'

type ContactFilter = 'all' | 'favorites' | 'online'

export function Contacts() {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<ContactFilter>('all')
  const [favorites, setFavorites] = useState(() => new Set(contacts.filter((c) => c.favorite).map((c) => c.id)))
  const { notice, show, dismiss } = useDemoNotice()

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return contacts.filter((contact) => {
      if (filter === 'favorites' && !favorites.has(contact.id)) return false
      if (filter === 'online' && contact.status === 'offline') return false
      if (!query) return true
      return (
        contact.name.toLowerCase().includes(query) ||
        contact.location.toLowerCase().includes(query) ||
        contact.role.toLowerCase().includes(query)
      )
    })
  }, [search, filter, favorites])

  function toggleFavorite(id: string) {
    setFavorites((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Contacts</h1>
          <p className="mt-1 max-w-2xl text-sm text-ink-muted">
            Your global network — {contacts.length} people across {new Set(contacts.map((c) => c.location.split(', ')[1])).size}{' '}
            countries, speaking 10+ languages.
          </p>
        </div>
        <Button
          icon={<UserPlus className="h-4 w-4" />}
          onClick={() =>
            show(
              'Adding contacts arrives with accounts',
              'Contact management needs the Supabase authentication & profiles batch. This preview shows sample contacts only.',
            )
          }
        >
          Add contact
        </Button>
      </div>

      {notice ? (
        <NoticeBanner tone="info" title={notice.title} onDismiss={dismiss}>
          {notice.body}
        </NoticeBanner>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search by name, role or city…"
          aria-label="Search contacts"
          className="w-full max-w-sm"
        />
        <Tabs
          className="border-0"
          value={filter}
          onChange={(id) => setFilter(id as ContactFilter)}
          tabs={[
            { id: 'all', label: 'All', icon: <Users className="h-4 w-4" /> },
            { id: 'favorites', label: 'Favorites', icon: <Star className="h-4 w-4" />, count: favorites.size },
            { id: 'online', label: 'Online', count: contacts.filter((c) => c.status !== 'offline').length },
          ]}
        />
      </div>

      {filtered.length === 0 ? (
        <Card className="p-12 text-center">
          <p className="text-sm text-ink-muted">No contacts match your search.</p>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((contact) => (
            <Card
              key={contact.id}
              className="group p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card"
            >
              <div className="flex items-start gap-3">
                <Avatar name={contact.name} size="lg" status={contact.status} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">{contact.name}</p>
                      <p className="truncate text-xs text-ink-muted">{contact.role}</p>
                    </div>
                    <IconButton
                      label={favorites.has(contact.id) ? `Remove ${contact.name} from favorites` : `Add ${contact.name} to favorites`}
                      icon={
                        <Star
                          className={cn(
                            'h-4 w-4 transition-colors',
                            favorites.has(contact.id) ? 'fill-warning text-warning' : 'text-ink-muted',
                          )}
                        />
                      }
                      size="sm"
                      onClick={() => toggleFavorite(contact.id)}
                    />
                  </div>

                  <div className="mt-2 space-y-1 text-[11px] text-ink-muted">
                    <p className="flex items-center gap-1.5">
                      <MapPin className="h-3 w-3" /> {contact.location}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Mail className="h-3 w-3" /> {contact.email}
                    </p>
                  </div>

                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {contact.languages.map((code) => (
                      <Badge key={code} tone="primary" className="text-[9px]">
                        {languageLabel(code)}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2">
                <Link to="/messages" className="flex-1">
                  <Button variant="outline" size="sm" fullWidth icon={<MessageSquare className="h-3.5 w-3.5" />}>
                    Message
                  </Button>
                </Link>
                <IconButton
                  label={`Call ${contact.name} (preview)`}
                  icon={<Phone className="h-4 w-4" />}
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    show(
                      'Calls are a preview',
                      `Audio and video calls with ${contact.name} arrive with the LiveKit batch. Nothing is dialed from this screen.`,
                    )
                  }
                />
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
