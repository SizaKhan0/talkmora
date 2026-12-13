import { useMemo, useState } from 'react'
import { MessagesSquare, Users } from 'lucide-react'
import { conversations } from '../lib/demo-data'
import { cn } from '../lib/utils'
import { Tabs } from '../components/ui/Tabs'
import { ConversationList } from '../components/messages/ConversationList'
import { ChatPanel } from '../components/messages/ChatPanel'

type Filter = 'all' | 'unread' | 'groups'

export function Messages() {
  const [selectedId, setSelectedId] = useState(conversations[0]?.id ?? '')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  /** On small screens only one pane is visible at a time. */
  const [mobilePane, setMobilePane] = useState<'list' | 'chat'>('chat')

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return conversations.filter((conversation) => {
      if (filter === 'unread' && conversation.unread === 0) return false
      if (filter === 'groups' && conversation.kind !== 'group') return false
      if (!query) return true
      return (
        conversation.name.toLowerCase().includes(query) ||
        conversation.preview.toLowerCase().includes(query)
      )
    })
  }, [search, filter])

  const selected = conversations.find((conversation) => conversation.id === selectedId) ?? conversations[0]

  function selectConversation(id: string) {
    setSelectedId(id)
    setMobilePane('chat')
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Messages</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Conversations across languages — with optional demo translations on every message.
          </p>
        </div>
        <Tabs
          className="w-full sm:w-auto"
          value={filter}
          onChange={(id) => setFilter(id as Filter)}
          tabs={[
            { id: 'all', label: 'All', icon: <MessagesSquare className="h-4 w-4" /> },
            { id: 'unread', label: 'Unread', count: conversations.reduce((sum, c) => sum + c.unread, 0) },
            { id: 'groups', label: 'Groups', icon: <Users className="h-4 w-4" /> },
          ]}
        />
      </div>

      <div className="grid h-[calc(100vh-16.5rem)] min-h-[540px] grid-cols-1 overflow-hidden rounded-2xl border border-line bg-surface shadow-soft lg:grid-cols-[340px_1fr] xl:grid-cols-[380px_1fr]">
        {/* Conversation list */}
        <div
          className={cn(
            'min-h-0 border-line lg:block lg:border-r',
            mobilePane === 'list' ? 'block' : 'hidden',
          )}
        >
          <ConversationList
            conversations={filtered}
            selectedId={selectedId}
            onSelect={selectConversation}
            search={search}
            onSearchChange={setSearch}
          />
        </div>

        {/* Chat panel */}
        <div className={cn('min-h-0', mobilePane === 'chat' ? 'block' : 'hidden lg:block')}>
          {selected ? (
            <ChatPanel
              key={selected.id}
              conversation={selected}
              onBack={() => setMobilePane('list')}
            />
          ) : null}
        </div>
      </div>
    </div>
  )
}
