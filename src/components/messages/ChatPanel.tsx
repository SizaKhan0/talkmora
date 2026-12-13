import { useMemo, useState } from 'react'
import {
  ArrowLeft,
  Languages,
  MoreHorizontal,
  Phone,
  Users,
  Video,
  Info,
} from 'lucide-react'
import type { DemoConversation, DemoMessage } from '../../lib/demo-data'
import { currentUser } from '../../lib/demo-data'
import { languageLabel } from '../../lib/languages'
import { useDemoNotice } from '../../hooks/useDemoNotice'
import { cn } from '../../lib/utils'
import { Avatar } from '../ui/Avatar'
import { Badge } from '../ui/Badge'
import { IconButton } from '../ui/IconButton'
import { NoticeBanner } from '../ui/NoticeBanner'
import { Switch } from '../ui/Switch'
import { MessageBubble } from './MessageBubble'
import { MessageComposer } from './MessageComposer'

interface ChatPanelProps {
  conversation: DemoConversation
  onBack?: () => void
}

export function ChatPanel({ conversation, onBack }: ChatPanelProps) {
  const [messages, setMessages] = useState<DemoMessage[]>(conversation.messages)
  const [autoTranslate, setAutoTranslate] = useState(true)
  const { notice, show, dismiss } = useDemoNotice()

  // Reset local message state when switching conversations.
  const [lastConversationId, setLastConversationId] = useState(conversation.id)
  if (lastConversationId !== conversation.id) {
    setLastConversationId(conversation.id)
    setMessages(conversation.messages)
  }

  const isGroup = conversation.kind === 'group'
  const autoTranslateTo = conversation.autoTranslateTo ?? 'en'

  const draftNotice = useMemo(
    () => ({
      attach:
        'Attachments use Cloudflare R2 storage in a future batch. File uploads are not connected in this preview — the demo conversations already include sample media.',
      voice:
        'Voice messages need the speech pipeline (Hugging Face + storage). Recording is simulated in this build; the play buttons in demo chats show the planned experience.',
      call:
        'Calls will run on LiveKit, which is not connected yet. The call screens are interface previews only — no audio or video is transmitted.',
    }),
    [],
  )

  function handleSend(text: string) {
    const newMessage: DemoMessage = {
      id: `local-${Date.now()}`,
      senderId: 'me',
      text,
      time: new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }),
      type: 'text',
      status: 'sent',
    }
    setMessages((list) => [...list, newMessage])
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
        {onBack ? (
          <IconButton label="Back to conversations" icon={<ArrowLeft className="h-5 w-5" />} onClick={onBack} className="sm:hidden" />
        ) : null}

        <Avatar
          name={conversation.name}
          size="sm"
          status={isGroup ? undefined : conversation.online ? 'online' : 'offline'}
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-ink">{conversation.name}</p>
          <p className="truncate text-[11px] text-ink-muted">
            {isGroup ? (
              <span className="inline-flex items-center gap-1">
                <Users className="h-3 w-3" /> {conversation.memberCount} members · group chat
              </span>
            ) : conversation.online ? (
              'Online now'
            ) : (
              'Last seen recently'
            )}
          </p>
        </div>

        <div className="flex items-center gap-1">
          <IconButton
            label="Start audio call (preview)"
            icon={<Phone className="h-[18px] w-[18px]" />}
            variant="ghost"
            onClick={() => show('Calls are a preview', draftNotice.call)}
          />
          <IconButton
            label="Start video call (preview)"
            icon={<Video className="h-[18px] w-[18px]" />}
            variant="ghost"
            onClick={() => show('Calls are a preview', draftNotice.call)}
          />
          <IconButton
            label="Conversation info"
            icon={<Info className="h-[18px] w-[18px]" />}
            variant="ghost"
            onClick={() =>
              show(
                'Conversation details',
                isGroup
                  ? 'Group management (members, permissions, invite links) ships with the accounts & database batch.'
                  : 'Contact details and shared-media shortcuts appear here once profiles are stored in Supabase.',
              )
            }
          />
          <IconButton label="More options" icon={<MoreHorizontal className="h-[18px] w-[18px]" />} variant="ghost" />
        </div>
      </div>

      {/* Auto-translate preference */}
      <div className="flex items-center gap-3 border-b border-line bg-sunken/60 px-4 py-2 sm:px-5">
        <Languages className="h-4 w-4 shrink-0 text-primary" />
        <div className="flex-1">
          <Switch
            checked={autoTranslate}
            onChange={setAutoTranslate}
            label={`Auto-translate to ${languageLabel(autoTranslateTo)}`}
            description="Messages show sample translations labelled “Demo” until a provider is connected."
          />
        </div>
      </div>

      {notice ? (
        <div className="px-4 pt-3 sm:px-5">
          <NoticeBanner tone="info" title={notice.title} onDismiss={dismiss}>
            {notice.body}
          </NoticeBanner>
        </div>
      ) : null}

      {/* Messages */}
      <div className="flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-6">
        <div className="flex justify-center">
          <Badge tone="neutral" className="text-[9px]">
            Demo conversation · sample content
          </Badge>
        </div>

        {messages.map((message, index) => {
          const isMine = message.senderId === 'me'
          const senderName = isMine
            ? currentUser.name
            : isGroup
              ? groupSenderName(message.senderId)
              : conversation.name
          // Show sender labels in groups, and on first message of a run in direct chats.
          const previous = messages[index - 1]
          const showSender = isGroup ? !isMine && previous?.senderId !== message.senderId : false

          return (
            <MessageBubble
              key={message.id}
              message={message}
              senderName={senderName}
              isMine={isMine}
              autoTranslate={autoTranslate}
              showSender={showSender}
            />
          )
        })}
      </div>

      <MessageComposer
        placeholder={isGroup ? `Message ${conversation.name}…` : `Message ${conversation.name.split(' ')[0]}…`}
        onSend={handleSend}
        onVoiceNote={() => show('Voice message simulated', draftNotice.voice)}
        onAttach={() => show('Attachments are a preview', draftNotice.attach)}
      />
    </div>
  )
}

const GROUP_SENDER_NAMES: Record<string, string> = {
  c1: 'Aarav Sharma',
  c2: 'Fatima Al-Rashid',
  c3: 'Sofía Ramírez',
  c4: 'Kenji Watanabe',
  c5: 'Lina Chen',
  c8: 'Priya Patel',
  c12: 'Hasan Rahman',
}

function groupSenderName(senderId: string): string {
  return GROUP_SENDER_NAMES[senderId] ?? 'Member'
}

/** Full-height chat shell used by the Messages page. */
export function ChatShell({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('flex h-full min-h-0 flex-col', className)}>{children}</div>
}
