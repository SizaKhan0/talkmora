/**
 * Canonical view models shared by demo data and the live Supabase layer.
 * UI components consume these shapes; both data sources map into them so the
 * interface stays identical in live and demo modes.
 */

export interface ChatMessage {
  id: string
  /** 'me' for the current user, otherwise a profile/user id. */
  senderId: string
  /** Optional display name resolved by the data layer (group chats). */
  senderName?: string
  text: string
  /** Clock label, e.g. "9:24 PM". */
  time: string
  type: 'text' | 'voice' | 'image' | 'file'
  /** Sample translation shown under the original (always labelled demo). */
  translation?: string
  voiceDuration?: string
  status?: 'sent' | 'delivered' | 'read'
  /** Short-lived signed URL for a private chat-media object. */
  mediaUrl?: string
  mediaName?: string
  mediaMimeType?: string
}

export interface ChatConversation {
  id: string
  kind: 'direct' | 'group'
  name: string
  memberCount?: number
  status: string
  preview: string
  time: string
  unread: number
  /** Auto-translate preference for this conversation. */
  autoTranslate: boolean
  messages: ChatMessage[]
  /** Display names of members keyed by user id (group chats). */
  memberNames?: Record<string, string>
}

export interface ChatContact {
  id: string
  name: string
  role: string
  location: string
  languages: string[]
  status: 'online' | 'away' | 'busy' | 'offline'
  lastSeen: string
  /** Live mode extras. */
  username?: string
  photoUrl?: string | null
  favorite?: boolean
  userId?: string
}

export interface ChatCall {
  id: string
  contactId: string
  name: string
  type: 'audio' | 'video'
  direction: 'incoming' | 'outgoing' | 'missed'
  time: string
  duration: string
}

export interface ChatGroup {
  id: string
  name: string
  description: string
  memberCount: number
  lastActive: string
  conversationId: string
}
