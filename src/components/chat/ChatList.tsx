import { CheckCheck, SquarePen } from 'lucide-react'
import type { DemoConversation } from '../../lib/demo-data'
import { cn } from '../../lib/utils'
import { Avatar } from '../ui/Avatar'
import { Badge } from '../ui/Badge'
import { IconButton } from '../ui/IconButton'
import { SearchInput } from '../ui/SearchInput'

interface ChatListProps {
  conversations: DemoConversation[]
  selectedId: string
  onSelect: (id: string) => void
  search: string
  onSearchChange: (value: string) => void
  onNewChat: () => void
  className?: string
}

/** Middle panel: search, "Chats" heading and the conversation list. */
export function ChatList({
  conversations,
  selectedId,
  onSelect,
  search,
  onSearchChange,
  onNewChat,
  className,
}: ChatListProps) {
  return (
    <div className={cn('flex min-h-0 flex-col bg-surface', className)}>
      {/* Search */}
      <div className="px-4 pb-1 pt-4">
        <SearchInput
          value={search}
          onChange={onSearchChange}
          placeholder="Search contacts or messages..."
          aria-label="Search contacts or messages"
          rounded="lg"
        />
      </div>

      {/* Heading */}
      <div className="flex items-center justify-between px-5 pb-1 pt-3">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-semibold tracking-tight text-ink">Chats</h2>
          <Badge tone="demo">Demo messages</Badge>
        </div>
        <IconButton
          label="New chat"
          icon={<SquarePen className="h-[19px] w-[19px]" />}
          onClick={onNewChat}
          className="text-accent hover:bg-accent/10"
        />
      </div>

      {/* Conversations */}
      <ul className="flex-1 overflow-y-auto px-2 pb-2">
        {conversations.length === 0 ? (
          <li className="px-4 py-10 text-center text-sm text-ink-muted">
            No chats match “{search}”.
          </li>
        ) : (
          conversations.map((conversation) => {
            const active = conversation.id === selectedId
            const lastMessage = conversation.messages[conversation.messages.length - 1]
            const showReadReceipt = lastMessage?.senderId === 'me' && lastMessage.status === 'read'

            return (
              <li key={conversation.id}>
                <button
                  type="button"
                  onClick={() => onSelect(conversation.id)}
                  className={cn(
                    'tm-focus flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors duration-150',
                    active ? 'bg-primary-soft' : 'hover:bg-ink/[0.04]',
                  )}
                >
                  <Avatar
                    name={conversation.name}
                    group={conversation.kind === 'group'}
                    size="md"
                    status={conversation.kind === 'direct' ? statusFromLabel(conversation.status) : undefined}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="truncate text-[15px] font-semibold text-ink">{conversation.name}</p>
                      <span
                        className={cn(
                          'shrink-0 text-[11px]',
                          conversation.unread > 0 ? 'font-medium text-primary' : 'text-ink-muted',
                        )}
                      >
                        {conversation.time}
                      </span>
                    </div>
                    <div className="mt-0.5 flex items-center justify-between gap-2">
                      <p className="truncate text-[13px] text-ink-secondary">{conversation.preview}</p>
                      <span className="flex shrink-0 items-center gap-1.5">
                        {showReadReceipt ? (
                          <CheckCheck className="h-4 w-4 text-accent" aria-label="Read" />
                        ) : null}
                        {conversation.unread > 0 ? (
                          <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary px-1 text-[11px] font-bold text-primary-fg">
                            {conversation.unread}
                          </span>
                        ) : null}
                      </span>
                    </div>
                  </div>
                </button>
              </li>
            )
          })
        )}
      </ul>
    </div>
  )
}

function statusFromLabel(status: string): 'online' | 'away' | 'offline' {
  if (status === 'online') return 'online'
  if (status.startsWith('last seen today')) return 'away'
  return 'offline'
}
