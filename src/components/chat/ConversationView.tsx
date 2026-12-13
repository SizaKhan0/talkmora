import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  Check,
  Languages,
  MessageCircle,
  MoreVertical,
  Search,
  Shield,
  Trash2,
  UserRound,
} from 'lucide-react'
import type { ChatConversation, ChatMessage } from '../../lib/chat-types'
import { cn } from '../../lib/utils'
import { Avatar } from '../ui/Avatar'
import { IconButton } from '../ui/IconButton'
import { showToast } from '../ui/Toast'
import { MessageBubble } from './MessageBubble'
import { Composer } from './Composer'

interface ConversationViewProps {
  conversation: ChatConversation | null
  autoTranslate: boolean
  onToggleAutoTranslate: (value: boolean) => void
  onSend: (text: string) => void
  onVoiceMessage: () => void
  onBack: () => void
  /** True when messages come from the live database. */
  live?: boolean
  className?: string
}

/** Right panel: conversation header, message area and composer. */
export function ConversationView({
  conversation,
  autoTranslate,
  onToggleAutoTranslate,
  onSend,
  onVoiceMessage,
  onBack,
  live = false,
  className,
}: ConversationViewProps) {
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const node = scrollRef.current
    if (node) node.scrollTop = node.scrollHeight
  }, [conversation?.messages.length, conversation?.id])

  if (!conversation) {
    return (
      <div className={cn('flex min-h-0 flex-1 items-center justify-center bg-wallpaper tm-wallpaper', className)}>
        <div className="mx-6 max-w-sm rounded-2xl border border-line bg-surface px-10 py-12 text-center shadow-soft">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-primary-soft text-primary">
            <MessageCircle className="h-10 w-10" />
          </div>
          <h2 className="mt-5 text-xl font-semibold text-ink">Welcome to TalkMora!</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
            Select a chat to start messaging with your friends and share ideas together — in any
            language.
          </p>
        </div>
      </div>
    )
  }

  const isEmpty = conversation.messages.length === 0

  return (
    <div className={cn('flex min-h-0 flex-1 flex-col', className)}>
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-line bg-surface px-4 py-2.5">
        <IconButton
          label="Back to chats"
          icon={<ArrowLeft className="h-5 w-5" />}
          size="sm"
          onClick={onBack}
          className="md:hidden"
        />
        <Avatar
          name={conversation.name}
          group={conversation.kind === 'group'}
          size="sm"
          status={conversation.kind === 'direct' ? statusFromLabel(conversation.status) : undefined}
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-semibold text-ink">{conversation.name}</p>
          <p className="truncate text-xs text-ink-secondary">
            {conversation.kind === 'group'
              ? `${conversation.memberCount} members`
              : conversation.status}
          </p>
        </div>
        <IconButton
          label="Search in conversation"
          icon={<Search className="h-[19px] w-[19px]" />}
          onClick={() =>
            showToast(
              'Search in conversation is coming soon',
              'In-chat message search ships in a later batch.',
            )
          }
        />
        <ConversationMenu
          autoTranslate={autoTranslate}
          onToggleAutoTranslate={onToggleAutoTranslate}
          name={conversation.name}
        />
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="tm-wallpaper min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-8">
        {isEmpty ? (
          <div className="flex h-full items-center justify-center">
            <div className="mx-6 max-w-sm rounded-2xl border border-line bg-surface px-10 py-12 text-center shadow-soft">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-primary-soft text-primary">
                <Avatar name={conversation.name} group={conversation.kind === 'group'} size="lg" />
              </div>
              <h2 className="mt-5 text-xl font-semibold text-ink">Welcome to {conversation.name}!</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                Start chatting with your friends and share ideas together.
              </p>
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-3xl space-y-2.5">
            <div className="flex justify-center">
              <span className="rounded-full bg-surface px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-ink-muted shadow-soft">
                Today
              </span>
            </div>

            {conversation.messages.map((message: ChatMessage) => {
              const isMine = message.senderId === 'me'
              const senderName = isMine
                ? 'You'
                : message.senderName ??
                  conversation.memberNames?.[message.senderId] ??
                  senderDisplayName(message.senderId, conversation.name)
              return (
                <MessageBubble
                  key={message.id}
                  message={message}
                  isMine={isMine}
                  senderName={senderName}
                  isGroup={conversation.kind === 'group'}
                  autoTranslate={autoTranslate}
                />
              )
            })}
          </div>
        )}
      </div>

      <Composer
        placeholder={`Message ${conversation.name}...`}
        onSend={onSend}
        onVoiceMessage={onVoiceMessage}
        onAttach={() =>
          showToast(
            'Attachments are coming soon',
            live
              ? 'File sharing arrives with media storage in a later batch — nothing is uploaded from here.'
              : 'File sharing will use media storage in a later batch. Voice and image messages shown here are demo samples.',
          )
        }
      />
    </div>
  )
}

/* ── Header menu ──────────────────────────────────────────────────────── */

function ConversationMenu({
  autoTranslate,
  onToggleAutoTranslate,
  name,
}: {
  autoTranslate: boolean
  onToggleAutoTranslate: (value: boolean) => void
  name: string
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  return (
    <div ref={ref} className="relative">
      <IconButton
        label="Conversation menu"
        icon={<MoreVertical className="h-5 w-5" />}
        onClick={() => setOpen((value) => !value)}
      />
      {open ? (
        <div className="absolute right-0 top-11 z-50 w-60 overflow-hidden rounded-xl border border-line bg-surface py-1.5 shadow-pop animate-scale-in">
          <MenuItem
            icon={<UserRound className="h-4 w-4" />}
            label="Contact info"
            onClick={() => {
              setOpen(false)
              showToast(
                'Contact profiles are coming soon',
                'Rich contact profiles open here in a later batch.',
              )
            }}
          />
          <MenuItem
            icon={<Languages className="h-4 w-4" />}
            label={
              <span className="flex w-full items-center justify-between">
                Auto-translate messages
                {autoTranslate ? <Check className="h-4 w-4 text-primary" /> : null}
              </span>
            }
            onClick={() => {
              onToggleAutoTranslate(!autoTranslate)
              setOpen(false)
            }}
          />
          <MenuItem
            icon={<Shield className="h-4 w-4" />}
            label="Encryption details"
            onClick={() => {
              setOpen(false)
              showToast(
                'Encryption details are coming soon',
                'End-to-end encryption status will be shown only once it is real — never claimed before it is verified.',
              )
            }}
          />
          <div className="my-1.5 border-t border-line" />
          <MenuItem
            icon={<Trash2 className="h-4 w-4 text-danger" />}
            label={<span className="text-danger">Clear chat</span>}
            onClick={() => {
              setOpen(false)
              showToast(
                'Clear chat is coming soon',
                `Deleting messages in “${name}” ships in a later batch.`,
              )
            }}
          />
        </div>
      ) : null}
    </div>
  )
}

function MenuItem({ icon, label, onClick }: { icon: React.ReactNode; label: React.ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="tm-focus flex w-full items-center gap-2.5 px-4 py-2 text-left text-sm text-ink-secondary transition-colors hover:bg-ink/[0.05] hover:text-ink"
    >
      <span className="text-ink-muted">{icon}</span>
      {label}
    </button>
  )
}

/* ── Helpers ──────────────────────────────────────────────────────────── */

const GROUP_SENDERS: Record<string, string> = {
  c1: 'Ayesha Rahman',
  c2: 'Ahmed Khan',
  c3: 'Maria Gonzalez',
  c4: 'Kenji Watanabe',
  c5: 'Fatima Al-Rashid',
  c6: 'Hasan Rahman',
  c8: 'Priya Patel',
}

function senderDisplayName(senderId: string, conversationName: string): string {
  return GROUP_SENDERS[senderId] ?? conversationName
}

function statusFromLabel(status: string): 'online' | 'away' | 'offline' {
  if (status === 'online') return 'online'
  if (status.startsWith('last seen today')) return 'away'
  return 'offline'
}
