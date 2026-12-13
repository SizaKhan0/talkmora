import type { DemoConversation } from '../../lib/demo-data'
import { cn } from '../../lib/utils'
import { Avatar } from '../ui/Avatar'
import { Badge } from '../ui/Badge'
import { SearchInput } from '../ui/SearchInput'

interface ConversationListProps {
  conversations: DemoConversation[]
  selectedId: string
  onSelect: (id: string) => void
  search: string
  onSearchChange: (value: string) => void
}

export function ConversationList({
  conversations,
  selectedId,
  onSelect,
  search,
  onSearchChange,
}: ConversationListProps) {
  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-line px-4 py-3.5">
        <SearchInput
          value={search}
          onChange={onSearchChange}
          placeholder="Search conversations & contacts…"
          aria-label="Search conversations"
        />
      </div>

      <ul className="flex-1 overflow-y-auto p-2">
        {conversations.length === 0 ? (
          <li className="px-4 py-10 text-center text-xs text-ink-muted">
            No conversations match “{search}”.
          </li>
        ) : (
          conversations.map((conversation) => {
            const active = conversation.id === selectedId
            return (
              <li key={conversation.id}>
                <button
                  type="button"
                  onClick={() => onSelect(conversation.id)}
                  className={cn(
                    'tm-focus flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left transition-all duration-200',
                    active
                      ? 'bg-primary/[0.1] shadow-[inset_0_0_0_1px] shadow-primary/25'
                      : 'hover:bg-ink/[0.04]',
                  )}
                >
                  <Avatar
                    name={conversation.name}
                    size="md"
                    status={
                      conversation.kind === 'group'
                        ? undefined
                        : conversation.online
                          ? 'online'
                          : 'offline'
                    }
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-ink">{conversation.name}</p>
                      <span className="shrink-0 text-[10px] text-ink-muted">{conversation.time}</span>
                    </div>
                    <div className="mt-0.5 flex items-center justify-between gap-2">
                      <p className="truncate text-xs text-ink-muted">{conversation.preview}</p>
                      {conversation.unread > 0 ? (
                        <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-bold text-primary-fg">
                          {conversation.unread}
                        </span>
                      ) : null}
                    </div>
                    {conversation.kind === 'group' ? (
                      <Badge tone="neutral" className="mt-1.5 text-[9px]">
                        Group · {conversation.memberCount} members
                      </Badge>
                    ) : null}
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
