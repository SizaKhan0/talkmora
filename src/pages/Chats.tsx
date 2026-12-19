import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  conversations as initialConversations,
  contacts,
  type DemoContact,
} from '../lib/demo-data'
import type { ChatConversation, ChatMessage } from '../lib/chat-types'
import { useAuth } from '../lib/auth'
import {
  ensureDirectConversation,
  fetchConversations,
  fetchMessages,
  sendMessage,
  sendAttachment,
} from '../lib/db'
import { ChatList } from '../components/chat/ChatList'
import { ConversationView } from '../components/chat/ConversationView'
import { NewChatModal } from '../components/chat/NewChatModal'
import { UserControls } from '../components/layout/UserControls'
import { showToast } from '../components/ui/Toast'

type MobilePane = 'list' | 'chat'

/** Main homepage — the three-panel chat interface (live DB or labelled demo). */
export function Chats() {
  const location = useLocation()
  const navigate = useNavigate()
  const { mode, user } = useAuth()
  const live = mode === 'live' && Boolean(user)

  const [conversations, setConversations] = useState<ChatConversation[]>(
    live ? [] : initialConversations,
  )
  const [loading, setLoading] = useState(live)
  const [selectedId, setSelectedId] = useState('')
  const [search, setSearch] = useState('')
  const [mobilePane, setMobilePane] = useState<MobilePane>('list')
  const [newChatOpen, setNewChatOpen] = useState(false)
  const errorShownRef = useRef(false)

  /* ── Live loading ─────────────────────────────────────────────────── */

  const loadList = useCallback(
    async (quiet: boolean) => {
      if (!user) return
      const result = await fetchConversations(user.id, true)
      setLoading(false)
      if (!result.ok) {
        if (!quiet && !errorShownRef.current) {
          errorShownRef.current = true
          showToast('Could not load conversations', result.message)
        }
        return
      }
      setConversations((previous) => {
        const previousById = new Map(previous.map((conv) => [conv.id, conv]))
        return result.data.map((conv) => {
          const prior = previousById.get(conv.id)
          // Keep fully loaded history for conversations already opened.
          if (prior && prior.messages.length > conv.messages.length) {
            return { ...conv, messages: prior.messages }
          }
          return conv
        })
      })
    },
    [user],
  )

  const loadMessagesFor = useCallback(
    async (conversationId: string, quiet: boolean) => {
      if (!user) return
      const result = await fetchMessages(conversationId, user.id)
      if (!result.ok) {
        if (!quiet) showToast('Could not load messages', result.message)
        return
      }
      setConversations((previous) =>
        previous.map((conv) => (conv.id === conversationId ? { ...conv, messages: result.data } : conv)),
      )
    },
    [user],
  )

  useEffect(() => {
    if (!live) return
    void loadList(true)
  }, [live, loadList])

  // Gentle polling keeps open chats and previews fresh.
  useEffect(() => {
    if (!live) return undefined
    const timer = window.setInterval(() => {
      void loadList(true)
      if (selectedId) void loadMessagesFor(selectedId, true)
    }, 8000)
    return () => window.clearInterval(timer)
  }, [live, selectedId, loadList, loadMessagesFor])

  /* ── Selection & creation ─────────────────────────────────────────── */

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
    if (live) void loadMessagesFor(id, true)
  }

  /** Demo only: open an existing chat or create a local demo chat. */
  function openOrCreateByName(name: string) {
    const existing = conversations.find((conversation) => conversation.name === name)
    if (existing) {
      openConversation(existing.id)
      return
    }
    const contact = contacts.find((item) => item.name === name)
    const created: ChatConversation = {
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
      `A conversation with ${name} was created in this browser session only — it is not synced to an account.`,
    )
  }

  /** Live: open (or create) a real direct conversation with a user id. */
  async function openWithUserId(userId: string) {
    if (!user) return
    const result = await ensureDirectConversation(user.id, userId)
    if (!result.ok) {
      showToast('Could not start the conversation', result.message)
      return
    }
    await loadList(true)
    openConversation(result.data)
  }

  // Deep links from Contacts / Groups pages.
  useEffect(() => {
    const state = location.state as
      | { openChatWith?: string; openChatWithUserId?: string; openConversationId?: string }
      | null
    if (!state) return
    if (state.openConversationId) {
      openConversation(state.openConversationId)
    } else if (state.openChatWithUserId && live) {
      void openWithUserId(state.openChatWithUserId)
    } else if (state.openChatWith) {
      openOrCreateByName(state.openChatWith)
    }
    navigate(location.pathname, { replace: true, state: null })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.state])

  function updateSelected(updater: (conversation: ChatConversation) => ChatConversation) {
    setConversations((list) =>
      list.map((conversation) => (conversation.id === selectedId ? updater(conversation) : conversation)),
    )
  }

  async function handleSend(text: string) {
    const now = new Date().toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
    if (live && user) {
      const conversationId = selectedId
      const result = await sendMessage(conversationId, user.id, text)
      if (!result.ok) {
        showToast('Message not sent', result.message)
        return
      }
      const message: ChatMessage = result.data
      updateSelected((conversation) => ({
        ...conversation,
        preview: text,
        time: now,
        messages: [...conversation.messages, message],
      }))
      return
    }
    const message: ChatMessage = {
      id: `local-${Date.now()}`,
      senderId: 'me',
      text,
      time: now,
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

  async function handleVoiceMessage(file: File) {
    if (live && user && selectedId) {
      const result = await sendAttachment(selectedId, user.id, file, 'voice')
      if (!result.ok) {
        showToast('Voice message not sent', result.message)
        return
      }
      const message = result.data
      updateSelected((conversation) => ({
        ...conversation,
        preview: '🎤 Voice message',
        time: message.time,
        messages: [...conversation.messages, message],
      }))
      return
    }

    const localUrl = URL.createObjectURL(file)
    const message: ChatMessage = {
      id: `local-${Date.now()}`,
      senderId: 'me',
      text: '',
      time: new Date().toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }),
      type: 'voice',
      mediaUrl: localUrl,
      mediaName: file.name,
      mediaMimeType: file.type,
      status: 'sent',
    }
    updateSelected((conversation) => ({
      ...conversation,
      preview: '🎤 Voice message',
      time: message.time,
      messages: [...conversation.messages, message],
    }))
  }

  async function handleAttachment(file: File) {
    if (!live || !user) {
      showToast('Sign in to share files', 'Real file sharing is available in a signed-in conversation.')
      return
    }
    if (!selectedId) return
    const result = await sendAttachment(selectedId, user.id, file)
    if (!result.ok) {
      showToast('Attachment not sent', result.message)
      return
    }
    const message = result.data
    updateSelected((conversation) => ({
      ...conversation,
      preview: message.type === 'image' ? '📷 Photo' : `📎 ${file.name}`,
      time: message.time,
      messages: [...conversation.messages, message],
    }))
  }

  function handleNewChatSelect(contact: DemoContact) {
    setNewChatOpen(false)
    if (live && contact.userId) {
      void openWithUserId(contact.userId)
      return
    }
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
          loading={loading && live}
          emptyHint={
            live
              ? 'No conversations yet — tap the pencil to start your first chat.'
              : undefined
          }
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
          onAttachment={handleAttachment}
          onBack={() => setMobilePane('list')}
        />
      </div>

      <NewChatModal open={newChatOpen} onClose={() => setNewChatOpen(false)} onSelect={handleNewChatSelect} />
    </div>
  )
}
