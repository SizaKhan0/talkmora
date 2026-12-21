/**
 * TalkMora live data layer — Supabase (PostgREST + RLS) access for the
 * 8 application tables. Every call runs as the signed-in user; Row Level
 * Security is the enforcement boundary (never a service-role key).
 *
 * Demo mode never touches this module's network calls — pages branch on
 * `isSupabaseConfigured` / `useAuth().mode` first.
 */

import { isSupabaseConfigured, supabase, type UserSettingsRow } from './supabase'
import type {
  ChatCall,
  ChatContact,
  ChatConversation,
  ChatGroup,
  ChatMessage,
} from './chat-types'

export type Result<T> = { ok: true; data: T } | { ok: false; message: string }

function fail<T>(message: string): Result<T> {
  return { ok: false, message }
}

function ok<T>(data: T): Result<T> {
  return { ok: true, data }
}

function guard(): boolean {
  return isSupabaseConfigured && supabase !== null
}

/* ── Time formatting ──────────────────────────────────────────────────── */

export function formatClock(iso: string): string {
  const date = new Date(iso)
  return date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
}

export function formatListStamp(iso: string): string {
  const date = new Date(iso)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  if (diffMs < 60_000) return 'Now'
  const sameDay = date.toDateString() === now.toDateString()
  if (sameDay) return formatClock(iso)
  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday'
  const diffDays = Math.floor(diffMs / 86_400_000)
  if (diffDays < 7) return date.toLocaleDateString(undefined, { weekday: 'short' })
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

function statusLabel(onlineStatus: string | null, lastSeenAt: string | null): string {
  if (onlineStatus === 'online') return 'online'
  if (onlineStatus === 'away' || onlineStatus === 'busy') return 'last seen recently'
  if (lastSeenAt) {
    const date = new Date(lastSeenAt)
    if (date.toDateString() === new Date().toDateString()) {
      return `last seen today at ${formatClock(lastSeenAt)}`
    }
    return `last seen ${formatListStamp(lastSeenAt)}`
  }
  return 'offline'
}

function durationLabel(seconds: number | null): string {
  if (seconds == null) return '—'
  if (seconds < 60) return `${seconds} s`
  const minutes = Math.floor(seconds / 60)
  const rest = seconds % 60
  return rest ? `${minutes} min ${rest} s` : `${minutes} min`
}

/* ── Profiles ─────────────────────────────────────────────────────────── */

export interface PersonSummary {
  id: string
  displayName: string
  username: string | null
  photoUrl: string | null
  bio: string | null
  country: string | null
  preferredLanguage: string
  onlineStatus: string
  lastSeenAt: string | null
  createdAt: string
}

interface ProfileLiteRow {
  id: string
  display_name: string
  username: string | null
  photo_url: string | null
  bio: string | null
  country: string | null
  preferred_language: string
  online_status: string
  last_seen_at: string | null
  created_at: string
}

function toPerson(row: ProfileLiteRow): PersonSummary {
  return {
    id: row.id,
    displayName: row.display_name ?? '',
    username: row.username,
    photoUrl: row.photo_url,
    bio: row.bio,
    country: row.country,
    preferredLanguage: row.preferred_language ?? 'en',
    onlineStatus: row.online_status ?? 'offline',
    lastSeenAt: row.last_seen_at,
    createdAt: row.created_at,
  }
}

const PROFILE_COLUMNS =
  'id, display_name, username, photo_url, bio, country, preferred_language, online_status, last_seen_at, created_at'

/** Create the profile row after signup when the DB trigger did not. */
export async function ensureProfile(userId: string, fallbackName: string): Promise<Result<PersonSummary | null>> {
  if (!guard()) return fail('Supabase is not configured.')
  try {
    const { data: existing, error } = await supabase!
      .from('profiles')
      .select(PROFILE_COLUMNS)
      .eq('id', userId)
      .maybeSingle()
    if (error) return fail(error.message)
    if (existing) return ok(toPerson(existing as ProfileLiteRow))
    // Live constraint: ^[a-z0-9_]{3,24}$
    const usernameBase =
      fallbackName.toLowerCase().replace(/[^a-z0-9_]/g, '_').slice(0, 24) || 'user'
    const suffixed = (base: string) =>
      `${base.slice(0, 19)}_${userId.slice(0, 4)}`.slice(0, 24)
    const { data: created, error: insertError } = await supabase!
      .from('profiles')
      .insert({ id: userId, display_name: fallbackName, username: usernameBase })
      .select(PROFILE_COLUMNS)
      .maybeSingle()
    if (insertError) {
      // Username collision → retry with a unique suffix; duplicate id → re-read.
      if (insertError.code === '23505') {
        const { data: created2 } = await supabase!
          .from('profiles')
          .insert({
            id: userId,
            display_name: fallbackName,
            username: suffixed(usernameBase),
          })
          .select(PROFILE_COLUMNS)
          .maybeSingle()
        return ok(created2 ? toPerson(created2 as ProfileLiteRow) : null)
      }
      return fail(insertError.message)
    }
    return ok(created ? toPerson(created as ProfileLiteRow) : null)
  } catch (error) {
    return fail(error instanceof Error ? error.message : 'Unexpected error')
  }
}

export async function searchPeople(query: string, excludeId: string): Promise<Result<PersonSummary[]>> {
  if (!guard()) return fail('Supabase is not configured.')
  try {
    const term = query.trim()
    let request = supabase!.from('profiles').select(PROFILE_COLUMNS).limit(20)
    if (term) {
      request = request.or(`display_name.ilike.%${term}%,username.ilike.%${term}%`)
    }
    const { data, error } = await request
    if (error) return fail(error.message)
    return ok(
      ((data ?? []) as ProfileLiteRow[]).filter((row) => row.id !== excludeId).map(toPerson),
    )
  } catch (error) {
    return fail(error instanceof Error ? error.message : 'Unexpected error')
  }
}

export async function fetchPeopleByIds(ids: string[]): Promise<Result<Map<string, PersonSummary>>> {
  const map = new Map<string, PersonSummary>()
  if (!guard() || ids.length === 0) return ok(map)
  try {
    const { data, error } = await supabase!
      .from('profiles')
      .select(PROFILE_COLUMNS)
      .in('id', ids)
    if (error) return fail(error.message)
    for (const row of (data ?? []) as ProfileLiteRow[]) map.set(row.id, toPerson(row))
    return ok(map)
  } catch (error) {
    return fail(error instanceof Error ? error.message : 'Unexpected error')
  }
}

/* ── Messages / conversations ─────────────────────────────────────────── */

interface MessageRow {
  id: string
  conversation_id: string
  sender_id: string
  message_type: string
  body: string
  media_path: string | null
  created_at: string
}

const MESSAGE_COLUMNS =
  'id, conversation_id, sender_id, message_type, body, media_path, created_at'

function toChatMessage(row: MessageRow, meId: string, names: Map<string, PersonSummary>): ChatMessage {
  const mine = row.sender_id === meId
  const person = names.get(row.sender_id)
  const hasMedia = Boolean(row.media_path)
  return {
    id: row.id,
    senderId: mine ? 'me' : row.sender_id,
    senderName: mine ? undefined : (person?.displayName ?? 'Member'),
    text: hasMedia && !row.body ? '📎 Attachment' : row.body,
    time: formatClock(row.created_at),
    type:
      row.message_type === 'voice'
        ? 'voice'
        : row.message_type === 'image'
          ? 'image'
          : row.message_type === 'file'
            ? 'file'
            : 'text',
    mediaName: hasMedia ? row.body || 'Attachment' : undefined,
    status: mine ? 'sent' : undefined,
  }
}

export async function fetchMessages(
  conversationId: string,
  meId: string,
): Promise<Result<ChatMessage[]>> {
  if (!guard()) return fail('Supabase is not configured.')
  try {
    const { data: rows, error } = await supabase!
      .from('messages')
      .select(MESSAGE_COLUMNS)
      .eq('conversation_id', conversationId)
      .is('deleted_at', null)
      .order('created_at', { ascending: true })
      .limit(500)
    if (error) return fail(error.message)
    const messageRows = (rows ?? []) as MessageRow[]
    const ids = Array.from(new Set(messageRows.map((row) => row.sender_id).filter((id) => id !== meId)))
    const people = await fetchPeopleByIds(ids)
    const names = people.ok ? people.data : new Map<string, PersonSummary>()
    const messages = await Promise.all(
      messageRows.map(async (row) => {
        const message = toChatMessage(row, meId, names)
        if (!row.media_path) return message
        const { data } = await supabase!.storage
          .from('chat-media')
          .createSignedUrl(row.media_path, 60 * 60)
        return { ...message, mediaUrl: data?.signedUrl }
      }),
    )
    return ok(messages)
  } catch (error) {
    return fail(error instanceof Error ? error.message : 'Unexpected error')
  }
}

export async function sendMessage(
  conversationId: string,
  meId: string,
  text: string,
): Promise<Result<ChatMessage>> {
  if (!guard()) return fail('Supabase is not configured.')
  try {
    const { data, error } = await supabase!
      .from('messages')
      .insert({ conversation_id: conversationId, sender_id: meId, message_type: 'text', body: text })
      .select(MESSAGE_COLUMNS)
      .single()
    if (error) return fail(error.message)
    return ok(toChatMessage(data as MessageRow, meId, new Map()))
  } catch (error) {
    return fail(error instanceof Error ? error.message : 'Unexpected error')
  }
}

const CHAT_MEDIA_BUCKET = 'chat-media'
const CHAT_MEDIA_MAX_BYTES = 50 * 1024 * 1024
const CHAT_MEDIA_TYPES = new Set([
  'image/jpeg', 'image/png', 'image/webp', 'image/gif',
  'audio/mpeg', 'audio/mp4', 'audio/ogg', 'audio/webm', 'audio/wav',
  'video/mp4', 'video/webm', 'application/pdf', 'text/plain',
])

/** Upload a private attachment and create its message row as the signed-in member. */
export async function sendAttachment(
  conversationId: string,
  meId: string,
  file: File,
  messageTypeOverride?: 'voice',
): Promise<Result<ChatMessage>> {
  if (!guard()) return fail('Supabase is not configured.')
  if (!file.type || !CHAT_MEDIA_TYPES.has(file.type)) {
    return fail('This file type is not supported.')
  }
  if (file.size <= 0 || file.size > CHAT_MEDIA_MAX_BYTES) {
    return fail('Choose a file smaller than 50 MB.')
  }

  const safeName = file.name.normalize('NFKC').replace(/[^a-zA-Z0-9._-]+/g, '_').slice(-120) || 'attachment'
  const objectPath = `${conversationId}/${meId}/${crypto.randomUUID()}-${safeName}`
  const messageType = messageTypeOverride ?? (file.type.startsWith('image/') ? 'image' : 'file')
  let uploaded = false

  try {
    const { error: uploadError } = await supabase!.storage
      .from(CHAT_MEDIA_BUCKET)
      .upload(objectPath, file, {
        cacheControl: '3600',
        contentType: file.type,
        upsert: false,
      })
    if (uploadError) return fail(uploadError.message)
    uploaded = true

    const { data, error } = await supabase!
      .from('messages')
      .insert({
        conversation_id: conversationId,
        sender_id: meId,
        message_type: messageType,
        body: file.name,
        media_path: objectPath,
      })
      .select(MESSAGE_COLUMNS)
      .single()

    if (error) {
      await supabase!.storage.from(CHAT_MEDIA_BUCKET).remove([objectPath])
      return fail(error.message)
    }

    const message = toChatMessage(data as MessageRow, meId, new Map())
    const { data: signed } = await supabase!.storage
      .from(CHAT_MEDIA_BUCKET)
      .createSignedUrl(objectPath, 60 * 60)
    return ok({ ...message, mediaUrl: signed?.signedUrl, mediaName: file.name, mediaMimeType: file.type })
  } catch (error) {
    if (uploaded) {
      await supabase!.storage.from(CHAT_MEDIA_BUCKET).remove([objectPath])
    }
    return fail(error instanceof Error ? error.message : 'Unexpected upload error')
  }
}

interface ConversationRow {
  id: string
  kind: string
  title: string | null
  created_by: string
  created_at: string
  updated_at: string
}

/**
 * Conversation list with members, previews and recent message cache,
 * shaped exactly like the demo conversations the UI already renders.
 */
export async function fetchConversations(
  meId: string,
  autoTranslate: boolean,
): Promise<Result<ChatConversation[]>> {
  if (!guard()) return fail('Supabase is not configured.')
  try {
    const { data: membershipRows, error: memberError } = await supabase!
      .from('conversation_members')
      .select('conversation_id, user_id, role')
      .eq('user_id', meId)
    if (memberError) return fail(memberError.message)

    const myIds = (membershipRows ?? []).map((row) => row.conversation_id as string)
    if (myIds.length === 0) return ok([])

    const { data: convRows, error: convError } = await supabase!
      .from('conversations')
      .select('id, kind, title, created_by, created_at, updated_at')
      .in('id', myIds)
    if (convError) return fail(convError.message)
    const conversations = (convRows ?? []) as ConversationRow[]

    const { data: allMemberRows, error: allMemberError } = await supabase!
      .from('conversation_members')
      .select('conversation_id, user_id, role')
      .in('conversation_id', myIds)
    if (allMemberError) return fail(allMemberError.message)

    const { data: recentRows, error: recentError } = await supabase!
      .from('messages')
      .select(MESSAGE_COLUMNS)
      .in('conversation_id', myIds)
      .is('deleted_at', null)
      .order('created_at', { ascending: false })
      .limit(300)
    if (recentError) return fail(recentError.message)

    const userIds = Array.from(
      new Set((allMemberRows ?? []).map((row) => row.user_id as string).filter((id) => id !== meId)),
    )
    const people = await fetchPeopleByIds(userIds)
    const names = people.ok ? people.data : new Map<string, PersonSummary>()

    const membersByConv = new Map<string, { user_id: string; role: string }[]>()
    for (const row of (allMemberRows ?? []) as { conversation_id: string; user_id: string; role: string }[]) {
      const list = membersByConv.get(row.conversation_id) ?? []
      list.push(row)
      membersByConv.set(row.conversation_id, list)
    }

    const messagesByConv = new Map<string, MessageRow[]>()
    for (const row of (recentRows ?? []) as MessageRow[]) {
      const list = messagesByConv.get(row.conversation_id) ?? []
      list.push(row)
      messagesByConv.set(row.conversation_id, list)
    }

    const result: ChatConversation[] = conversations.map((conv) => {
      const members = membersByConv.get(conv.id) ?? []
      const isGroup = conv.kind === 'group'
      const other = members.find((member) => member.user_id !== meId)
      const otherPerson = other ? names.get(other.user_id) : undefined
      const memberNames: Record<string, string> = {}
      for (const member of members) {
        if (member.user_id === meId) memberNames[member.user_id] = 'You'
        else memberNames[member.user_id] = names.get(member.user_id)?.displayName ?? 'Member'
      }
      // messages arrive newest-first; reverse for display order
      const messageRows = [...(messagesByConv.get(conv.id) ?? [])].reverse()
      const lastRow = messageRows[messageRows.length - 1]
      const lastMessage = lastRow ? toChatMessage(lastRow, meId, names) : null
      const name = isGroup
        ? conv.title ?? 'Group'
        : otherPerson?.displayName ?? otherPerson?.username ?? 'Conversation'
      return {
        id: conv.id,
        kind: isGroup ? 'group' : 'direct',
        name,
        memberCount: isGroup ? members.length : undefined,
        status: isGroup
          ? `${members.length} member${members.length === 1 ? '' : 's'}`
          : statusLabel(otherPerson?.onlineStatus ?? null, otherPerson?.lastSeenAt ?? null),
        preview: lastMessage
          ? lastMessage.type === 'voice'
            ? '🎤 Voice message'
            : lastMessage.text
          : 'No messages yet',
        time: lastRow ? formatListStamp(lastRow.created_at) : formatListStamp(conv.updated_at),
        unread: 0,
        autoTranslate,
        messages: messageRows.map((row) => toChatMessage(row, meId, names)),
        memberNames,
      }
    })

    result.sort((a, b) => {
      const aConv = conversations.find((conv) => conv.id === a.id)
      const bConv = conversations.find((conv) => conv.id === b.id)
      const aTime = messagesByConv.get(a.id)?.[0]?.created_at ?? aConv?.updated_at ?? ''
      const bTime = messagesByConv.get(b.id)?.[0]?.created_at ?? bConv?.updated_at ?? ''
      return bTime.localeCompare(aTime)
    })
    return ok(result)
  } catch (error) {
    return fail(error instanceof Error ? error.message : 'Unexpected error')
  }
}

/** Find an existing direct conversation between two users, if any. */
export async function findDirectConversation(
  meId: string,
  otherId: string,
): Promise<Result<string | null>> {
  if (!guard()) return fail('Supabase is not configured.')
  try {
    const { data: mine, error: e1 } = await supabase!
      .from('conversation_members')
      .select('conversation_id')
      .eq('user_id', meId)
    if (e1) return fail(e1.message)
    const { data: theirs, error: e2 } = await supabase!
      .from('conversation_members')
      .select('conversation_id')
      .eq('user_id', otherId)
    if (e2) return fail(e2.message)
    const theirIds = new Set((theirs ?? []).map((row) => row.conversation_id as string))
    const shared = (mine ?? [])
      .map((row) => row.conversation_id as string)
      .filter((id) => theirIds.has(id))
    if (shared.length === 0) return ok(null)
    const { data: convs, error: e3 } = await supabase!
      .from('conversations')
      .select('id, kind')
      .in('id', shared)
    if (e3) return fail(e3.message)
    const direct = (convs ?? []).find((conv) => conv.kind === 'direct')
    return ok(direct ? (direct.id as string) : null)
  } catch (error) {
    return fail(error instanceof Error ? error.message : 'Unexpected error')
  }
}

/** Open (or create) a direct conversation with another user. */
function chatCreationError(message: string): string {
  if (message.includes('not_authenticated')) return 'Your session has expired. Please sign in again.'
  if (message.includes('invalid_recipient')) return 'You cannot start a conversation with yourself.'
  if (message.includes('recipient_not_found')) return 'That user could not be found.'
  if (message.includes('title_required')) return 'Give the group a name.'
  if (message.includes('member_not_found')) return 'One of the selected members could not be found.'
  return message
}

export async function ensureDirectConversation(
  _meId: string,
  otherId: string,
): Promise<Result<string>> {
  if (!guard()) return fail('Supabase is not configured.')
  try {
    // Use the authenticated session as the RLS actor; never trust a stale UI id.
    const { data: authData, error: authError } = await supabase!.auth.getUser()
    const actorId = authData.user?.id
    if (authError || !actorId) return fail('Your session has expired. Please sign in again.')
    if (actorId === otherId) return fail('You cannot start a conversation with yourself.')

    const { data, error } = await supabase!.rpc('create_direct_conversation', {
      p_other: otherId,
    })
    if (!error) return ok(data as string)
    if (!/PGRST202|Could not find the function/i.test(error.message)) {
      return fail(chatCreationError(error.message))
    }
    // TEMPORARY fallback (client flow shipped by PR #6/bd4e48a) for databases
    // where migration 20261221000000 is not applied yet. Remove once applied.
    const existing = await findDirectConversation(actorId, otherId)
    if (!existing.ok) return existing
    if (existing.data) return ok(existing.data)
    const conversationId = crypto.randomUUID()
    const { error: insError } = await supabase!
      .from('conversations')
      .insert({ id: conversationId, kind: 'direct', created_by: actorId })
    if (insError) return fail(insError.message)
    const { error: memberError } = await supabase!.from('conversation_members').insert([
      { conversation_id: conversationId, user_id: actorId, role: 'owner' },
      { conversation_id: conversationId, user_id: otherId, role: 'member' },
    ])
    if (memberError) return fail(memberError.message)
    return ok(conversationId)
  } catch (error) {
    return fail(error instanceof Error ? error.message : 'Unexpected error')
  }
}

/** Create a group conversation with the given member ids (owner = meId). */
export async function createGroupConversation(
  _meId: string,
  title: string,
  description: string,
  memberIds: string[],
): Promise<Result<string>> {
  if (!guard()) return fail('Supabase is not configured.')
  if (!title.trim()) return fail('Give the group a name.')
  try {
    const { data: authData, error: authError } = await supabase!.auth.getUser()
    const actorId = authData.user?.id
    if (authError || !actorId) return fail('Your session has expired. Please sign in again.')

    const { data, error } = await supabase!.rpc('create_group_conversation', {
      p_title: title,
      p_description: description,
      p_members: memberIds.filter((userId) => userId !== actorId),
    })
    if (!error) return ok(data as string)
    if (!/PGRST202|Could not find the function/i.test(error.message)) {
      return fail(chatCreationError(error.message))
    }
    // TEMPORARY fallback (client flow shipped by PR #6/bd4e48a) for databases
    // where migration 20261221000000 is not applied yet. Remove once applied.
    const conversationId = crypto.randomUUID()
    const { error: insError } = await supabase!
      .from('conversations')
      .insert({ id: conversationId, kind: 'group', title, created_by: actorId })
    if (insError) return fail(insError.message)
    const { error: groupError } = await supabase!
      .from('groups')
      .insert({ conversation_id: conversationId, description: description || null })
    if (groupError) return fail(groupError.message)
    const rows = [
      { conversation_id: conversationId, user_id: actorId, role: 'owner' },
      ...memberIds.filter((userId) => userId !== actorId).map((userId) => ({ conversation_id: conversationId, user_id: userId, role: 'member' })),
    ]
    const { error: memberError } = await supabase!.from('conversation_members').insert(rows)
    if (memberError) return fail(memberError.message)
    return ok(conversationId)
  } catch (error) {
    return fail(error instanceof Error ? error.message : 'Unexpected error')
  }
}

/* ── Contacts ─────────────────────────────────────────────────────────── */

export async function fetchContacts(meId: string): Promise<Result<ChatContact[]>> {
  if (!guard()) return fail('Supabase is not configured.')
  try {
    const { data: rows, error } = await supabase!
      .from('contacts')
      .select('id, contact_id, alias, favorite, created_at')
      .eq('owner_id', meId)
      .order('created_at', { ascending: false })
    if (error) return fail(error.message)
    const contactRows = (rows ?? []) as {
      id: string
      contact_id: string
      alias: string | null
      favorite: boolean
    }[]
    const people = await fetchPeopleByIds(contactRows.map((row) => row.contact_id))
    const names = people.ok ? people.data : new Map<string, PersonSummary>()
    return ok(
      contactRows.map((row) => {
        const person = names.get(row.contact_id)
        return {
          id: row.id,
          userId: row.contact_id,
          name: row.alias || person?.displayName || person?.username || 'Contact',
          role: person?.username ? `@${person.username}` : '',
          location: person?.country ?? '',
          languages: person ? [person.preferredLanguage] : [],
          status: (person?.onlineStatus as ChatContact['status']) ?? 'offline',
          lastSeen: statusLabel(person?.onlineStatus ?? null, person?.lastSeenAt ?? null),
          username: person?.username ?? undefined,
          photoUrl: person?.photoUrl ?? null,
          favorite: row.favorite,
        }
      }),
    )
  } catch (error) {
    return fail(error instanceof Error ? error.message : 'Unexpected error')
  }
}

export async function addContact(meId: string, contactId: string): Promise<Result<null>> {
  if (!guard()) return fail('Supabase is not configured.')
  const { error } = await supabase!
    .from('contacts')
    .insert({ owner_id: meId, contact_id: contactId })
  return error ? fail(error.message) : ok(null)
}

export async function removeContact(meId: string, contactId: string): Promise<Result<null>> {
  if (!guard()) return fail('Supabase is not configured.')
  const { error } = await supabase!
    .from('contacts')
    .delete()
    .eq('owner_id', meId)
    .eq('contact_id', contactId)
  return error ? fail(error.message) : ok(null)
}

export async function setContactFavorite(
  meId: string,
  contactId: string,
  favorite: boolean,
): Promise<Result<null>> {
  if (!guard()) return fail('Supabase is not configured.')
  const { error } = await supabase!
    .from('contacts')
    .update({ favorite })
    .eq('owner_id', meId)
    .eq('contact_id', contactId)
  return error ? fail(error.message) : ok(null)
}

/* ── Groups ───────────────────────────────────────────────────────────── */

export async function fetchGroups(meId: string): Promise<Result<ChatGroup[]>> {
  if (!guard()) return fail('Supabase is not configured.')
  try {
    const conversations = await fetchConversations(meId, true)
    if (!conversations.ok) return conversations
    const groups = conversations.data.filter((conv) => conv.kind === 'group')
    const ids = groups.map((group) => group.id)
    let descriptions = new Map<string, string>()
    if (ids.length > 0) {
      const { data: groupRows } = await supabase!
        .from('groups')
        .select('conversation_id, description')
        .in('conversation_id', ids)
      descriptions = new Map(
        ((groupRows ?? []) as { conversation_id: string; description: string | null }[]).map((row) => [
          row.conversation_id,
          row.description ?? '',
        ]),
      )
    }
    return ok(
      groups.map((group) => ({
        id: group.id,
        name: group.name,
        description: descriptions.get(group.id) ?? '',
        memberCount: group.memberCount ?? 0,
        lastActive: group.time,
        conversationId: group.id,
      })),
    )
  } catch (error) {
    return fail(error instanceof Error ? error.message : 'Unexpected error')
  }
}

/* ── Calls (call log foundation — calling itself is a later batch) ────── */

function formatCallStamp(iso: string): string {
  const date = new Date(iso)
  const sameDay = date.toDateString() === new Date().toDateString()
  return sameDay ? `Today, ${formatClock(iso)}` : `${formatListStamp(iso)}, ${formatClock(iso)}`
}

export async function fetchCalls(meId: string): Promise<Result<ChatCall[]>> {
  if (!guard()) return fail('Supabase is not configured.')
  try {
    // RLS restricts rows to calls the user participated in.
    const { data: rows, error } = await supabase!
      .from('calls')
      .select('id, conversation_id, caller_id, kind, status, started_at, duration_seconds')
      .order('started_at', { ascending: false })
      .limit(100)
    if (error) return fail(error.message)
    const callRows = (rows ?? []) as {
      id: string
      conversation_id: string | null
      caller_id: string
      kind: string
      status: string
      started_at: string
      duration_seconds: number | null
    }[]
    const convIds = Array.from(
      new Set(callRows.map((row) => row.conversation_id).filter((id): id is string => id != null)),
    )
    const counterpartByConv = new Map<string, string>()
    if (convIds.length > 0) {
      const { data: memberRows } = await supabase!
        .from('conversation_members')
        .select('conversation_id, user_id')
        .in('conversation_id', convIds)
      for (const row of (memberRows ?? []) as { conversation_id: string; user_id: string }[]) {
        if (row.user_id !== meId) counterpartByConv.set(row.conversation_id, row.user_id)
      }
    }
    const personIds = Array.from(
      new Set([
        ...callRows.map((row) => row.caller_id),
        ...counterpartByConv.values(),
      ]),
    )
    const people = await fetchPeopleByIds(personIds)
    const names = people.ok ? people.data : new Map<string, PersonSummary>()
    return ok(
      callRows.map((row) => {
        const mine = row.caller_id === meId
        const counterpartId = mine
          ? row.conversation_id
            ? counterpartByConv.get(row.conversation_id)
            : undefined
          : row.caller_id
        const person = counterpartId ? names.get(counterpartId) : undefined
        return {
          id: row.id,
          contactId: counterpartId ?? row.caller_id,
          name: person?.displayName ?? person?.username ?? 'Unknown',
          type: row.kind === 'video' ? 'video' : 'audio',
          direction: mine ? 'outgoing' : row.status === 'missed' ? 'missed' : 'incoming',
          time: formatCallStamp(row.started_at),
          duration: durationLabel(row.duration_seconds),
        }
      }),
    )
  } catch (error) {
    return fail(error instanceof Error ? error.message : 'Unexpected error')
  }
}

/* ── User settings ────────────────────────────────────────────────────── */

export async function fetchUserSettings(meId: string): Promise<Result<UserSettingsRow | null>> {
  if (!guard()) return fail('Supabase is not configured.')
  try {
    const { data, error } = await supabase!
      .from('user_settings')
      .select('*')
      .eq('user_id', meId)
      .maybeSingle()
    if (error) return fail(error.message)
    return ok((data as UserSettingsRow | null) ?? null)
  } catch (error) {
    return fail(error instanceof Error ? error.message : 'Unexpected error')
  }
}

export async function saveUserSettings(
  meId: string,
  patch: Partial<Omit<UserSettingsRow, 'user_id'>>,
): Promise<Result<null>> {
  if (!guard()) return fail('Supabase is not configured.')
  const { error } = await supabase!
    .from('user_settings')
    .upsert({ user_id: meId, ...patch })
  return error ? fail(error.message) : ok(null)
}
