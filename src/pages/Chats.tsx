import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  conversations as initialConversations,
  contacts,
  type DemoContact,
  type DemoConversation,
  type DemoMessage,
} from '../lib/demo-data'
import { ChatList } from '../components/chat/ChatList'
import { ConversationView } from '../components/chat/ConversationView'
import { NewChatModal } from '../components/chat/NewChatModal'
import { UserControls } from '../components/layout/UserControls'
import { showToast } from '../components/ui/Toast'

type MobilePane = 'list' | 'chat'

/** Main homepage — the three-panel chat interface. */
export function Chats() {
  const location = useLocation()
  const navigate = useNavigate()

  const [conversations, setConversations] = useState<DemoConversation[]>(initialConversations)
  const [selectedId, setSelectedId] = useState('')
  const [search, setSearch] = useState('')
  const [mobilePane, setMobilePane] = useState<MobilePane>('list')
  const [newChatOpen, setNewChatOpen] = useState(false)

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return conversations
    return conversations.filter(
      (conversation) =>
        conversation.name.toLowerCase().includes(query) ||
        conversation.preview.toLowerCase().includes(query) ||
        conversation.messages.some((message) => message.text.toLowerCase().includes(query)),
    )
  }, [conversations, search])

  const selected = conversations.find((conversation) => conversation.id === selectedId) ?? null

  function openConversation(id: string) {
    setSelectedId(id)
    setMobilePane('chat')
    setConversations((list) =>
      list.map((conversation) => (conversation.id === id ? { ...conversation, unread: 0 } : conversation)),
    )
  }

  /** Open an existing direct chat or create a local demo chat. */
  function openOrCreateByName(name: string) {
    const existing = conversations.find((conversation) => conversation.name === name)
    if (existing) {
      openConversation(existing.id)
      return
    }
    const contact = contacts.find((item) => item.name === name)
    const created: DemoConversation = {
      id: `conv-${Date.now()}`,
      kind: 'direct',
      name,
      status: contact?.status === 'online' ? 'online' : contact?.lastSeen ?? 'demo contact',
      preview: 'No messages yet',
      time: 'Now',
      unread: 0,
      autoTranslate: true,
      messages: [],
    }
    setConversations((list) => [created, ...list])
    openConversation(created.id)
    showToast(
      'Demo chat created locally',
      `A conversation with ${name} was created in this browser session only — it is not synced to an account yet.`,
    )
  }

  // Deep link from Contacts / Groups pages: open a chat with someone.
  useEffect(() => {
    const state = location.state as { openChatWith?: string } | null
    if (state?.openChatWith) {
      openOrCreateByName(state.openChatWith)
      navigate(location.pathname, { replace: true, state: null })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.state])

  function updateSelected(updater: (conversation: DemoConversation) => DemoConversation) {
    setConversations((list) =>
      list.map((conversation) => (conversation.id === selectedId ? updater(conversation) : conversation)),
    )
  }

  function handleSend(text: string) {
    const message: DemoMessage = {
      id: `local-${Date.now()}`,
      senderId: 'me',
      text,
      time: new Date().toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }),
      type: 'text',
      status: 'sent',
    }
    updateSelected((conversation) => ({
      ...conversation,
      preview: text,
      time: message.time,
      messages: [...conversation.messages, message],
    }))
  }

  function handleVoiceMessage() {
    const message: DemoMessage = {
      id: `local-${Date.now()}`,
      senderId: 'me',
      text: '',
      time: new Date().toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }),
      type: 'voice',
      voiceDuration: '0:04',
      status: 'sent',
    }
    updateSelected((conversation) => ({
      ...conversation,
      preview: '🎤 Voice message',
      time: message.time,
      messages: [...conversation.messages, message],
    }))
  }

  function handleNewChatSelect(contact: DemoContact) {
    setNewChatOpen(false)
    openOrCreateByName(contact.name)
  }

  return (
    <div className="flex h-[calc(100dvh-7.75rem)] min-h-[420px] md:h-[100dvh]">
      {/* Middle panel — chat list */}
      <div
        className={
          mobilePane === 'chat' ? 'hidden w-full min-w-0 md:flex md:w-[300px] lg:w-[340px] xl:w-[380px]' : 'flex w-full min-w-0 md:w-[300px] lg:w-[340px] xl:w-[380px]'
        }
      >
        <ChatList
          className="w-full border-line md:border-r"
          conversations={filtered}
          selectedId={selectedId}
          onSelect={openConversation}
          search={search}
          onSearchChange={setSearch}
          onNewChat={() => setNewChatOpen(true)}
        />
      </div>

      {/* Right panel — conversation */}
      <div className={mobilePane === 'chat' ? 'flex min-w-0 flex-1 flex-col' : 'hidden min-w-0 flex-1 md:flex md:flex-col'}>
        {/* Desktop control strip (theme, profile, menu) — reference layout */}
        <div className="hidden items-center justify-end border-b border-line bg-surface px-4 py-1.5 md:flex">
          <UserControls />
        </div>
        <ConversationView
          conversation={selected}
          autoTranslate={selected?.autoTranslate ?? true}
          onToggleAutoTranslate={(value) =>
            updateSelected((conversation) => ({ ...conversation, autoTranslate: value }))
          }
          onSend={handleSend}
          onVoiceMessage={handleVoiceMessage}
          onBack={() => setMobilePane('list')}
        />
      </div>

      <NewChatModal open={newChatOpen} onClose={() => setNewChatOpen(false)} onSelect={handleNewChatSelect} />
    </div>
  )
}
