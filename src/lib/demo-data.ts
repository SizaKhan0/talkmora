/**
 * Realistic demo content for the TalkMora interface.
 *
 * All data below is fictional sample content used to demonstrate the interface.
 * No real user data, accounts or conversations are involved.
 */

import avatarAyesha from '../assets/avatar-ayesha.jpg'
import avatarAhmed from '../assets/avatar-ahmed.jpg'
import avatarMaria from '../assets/avatar-maria.jpg'
import avatarTanvir from '../assets/avatar-tanvir.jpg'
import avatarTeam from '../assets/avatar-team.jpg'

/** Photo avatars for demo people; everyone else falls back to initials. */
export const AVATAR_PHOTOS: Record<string, string> = {
  'Ayesha Rahman': avatarAyesha,
  'Ahmed Khan': avatarAhmed,
  'Maria Gonzalez': avatarMaria,
  'Tanvir Ahmed': avatarTanvir,
  'Team TalkMora': avatarTeam,
}

export interface DemoUser {
  id: string
  name: string
  handle: string
  role: string
  location: string
  email: string
  status: string
  languages: { code: string; level: string }[]
}

export interface DemoContact {
  id: string
  name: string
  role: string
  location: string
  languages: string[]
  status: 'online' | 'away' | 'busy' | 'offline'
  lastSeen: string
}

export interface DemoMessage {
  id: string
  /** 'me' for the current user, otherwise a contact/user id. */
  senderId: string
  text: string
  /** Clock label, e.g. "9:24 PM". */
  time: string
  type: 'text' | 'voice' | 'image'
  /** Sample translation shown under the original (always labelled demo). */
  translation?: string
  voiceDuration?: string
  status?: 'sent' | 'delivered' | 'read'
}

export interface DemoConversation {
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
  messages: DemoMessage[]
}

export interface DemoCall {
  id: string
  contactId: string
  name: string
  type: 'audio' | 'video'
  direction: 'incoming' | 'outgoing' | 'missed'
  time: string
  duration: string
}

export interface DemoGroup {
  id: string
  name: string
  description: string
  memberCount: number
  lastActive: string
  conversationId: string
}

export interface DemoTranslationHistoryItem {
  id: string
  from: string
  to: string
  input: string
  output: string
  time: string
}

export interface DemoVoiceSession {
  id: string
  from: string
  to: string
  duration: string
  time: string
  transcript: string
  translation: string
}

export const currentUser: DemoUser = {
  id: 'me',
  name: 'Tanvir Ahmed',
  handle: '@tanvir',
  role: 'Product Designer',
  location: 'Dhaka, Bangladesh',
  email: 'tanvir@talkmora.demo',
  status: 'online',
  languages: [
    { code: 'bn', level: 'Native' },
    { code: 'en', level: 'Fluent' },
    { code: 'hi', level: 'Conversational' },
    { code: 'es', level: 'Learning' },
  ],
}

export const contacts: DemoContact[] = [
  { id: 'c1', name: 'Ayesha Rahman', role: 'Content Strategist', location: 'Dhaka, Bangladesh', languages: ['bn', 'en'], status: 'online', lastSeen: 'online' },
  { id: 'c2', name: 'Ahmed Khan', role: 'Software Engineer', location: 'Karachi, Pakistan', languages: ['ur', 'en'], status: 'online', lastSeen: 'online' },
  { id: 'c3', name: 'Maria Gonzalez', role: 'UX Researcher', location: 'Madrid, Spain', languages: ['es', 'en'], status: 'away', lastSeen: 'last seen today at 11:02 AM' },
  { id: 'c4', name: 'Kenji Watanabe', role: 'Engineering Manager', location: 'Tokyo, Japan', languages: ['ja', 'en'], status: 'offline', lastSeen: 'last seen yesterday at 8:41 PM' },
  { id: 'c5', name: 'Fatima Al-Rashid', role: 'Marketing Lead', location: 'Dubai, UAE', languages: ['ar', 'en', 'fr'], status: 'online', lastSeen: 'online' },
  { id: 'c6', name: 'Hasan Rahman', role: 'Startup Founder', location: 'Chattogram, Bangladesh', languages: ['bn', 'en'], status: 'away', lastSeen: 'last seen today at 9:15 AM' },
  { id: 'c7', name: 'Lina Chen', role: 'Data Scientist', location: 'Shanghai, China', languages: ['zh', 'en'], status: 'offline', lastSeen: 'last seen yesterday at 6:30 PM' },
  { id: 'c8', name: 'Priya Patel', role: 'Product Manager', location: 'Mumbai, India', languages: ['hi', 'en'], status: 'online', lastSeen: 'online' },
  { id: 'c9', name: 'Omar Hassan', role: 'Finance Director', location: 'Cairo, Egypt', languages: ['ar', 'fr'], status: 'offline', lastSeen: 'last seen Monday at 4:47 PM' },
  { id: 'c10', name: 'Yuki Tanaka', role: 'Localization Lead', location: 'Osaka, Japan', languages: ['ja', 'en'], status: 'away', lastSeen: 'last seen today at 1:20 PM' },
]

export const conversations: DemoConversation[] = [
  {
    id: 'conv1',
    kind: 'group',
    name: 'Global Friends',
    memberCount: 3,
    status: 'Ayesha, Ahmed, You',
    preview: 'Hello everyone!',
    time: '9:24 PM',
    unread: 1,
    autoTranslate: true,
    messages: [
      { id: 'm1', senderId: 'c2', text: 'Hey everyone! Ready for the weekend trip?', time: '9:20 PM', type: 'text' },
      { id: 'm2', senderId: 'c3', text: '¡Sí! Ya reservé los boletos.', time: '9:22 PM', type: 'text', translation: 'Yes! I already booked the tickets.' },
      { id: 'm3', senderId: 'me', text: 'Awesome — see you all there 👋', time: '9:23 PM', type: 'text', status: 'read' },
      { id: 'm4', senderId: 'c1', text: 'Hello everyone!', time: '9:24 PM', type: 'text' },
    ],
  },
  {
    id: 'conv2',
    kind: 'direct',
    name: 'Ayesha Rahman',
    status: 'online',
    preview: 'See you soon!',
    time: '8:45 PM',
    unread: 0,
    autoTranslate: true,
    messages: [
      { id: 'm1', senderId: 'c1', text: 'The translation review is done — everything looks great!', time: '8:38 PM', type: 'text' },
      { id: 'm2', senderId: 'c1', text: '', time: '8:39 PM', type: 'voice', voiceDuration: '0:12' },
      { id: 'm3', senderId: 'me', text: 'Thank you, Ayesha! That helps a lot.', time: '8:42 PM', type: 'text', status: 'read' },
      { id: 'm4', senderId: 'c1', text: 'See you soon!', time: '8:45 PM', type: 'text' },
    ],
  },
  {
    id: 'conv3',
    kind: 'group',
    name: 'Dhaka Group',
    memberCount: 12,
    status: '12 members',
    preview: 'Nice 👍',
    time: '7:30 PM',
    unread: 0,
    autoTranslate: true,
    messages: [
      { id: 'm1', senderId: 'c6', text: 'ভেন্যু কনফার্ম হয়ে গেছে!', time: '7:10 PM', type: 'text', translation: 'The venue is confirmed!' },
      { id: 'm2', senderId: 'me', text: 'Great work, Hasan!', time: '7:20 PM', type: 'text', status: 'read' },
      { id: 'm3', senderId: 'c1', text: 'Nice 👍', time: '7:30 PM', type: 'text' },
    ],
  },
  {
    id: 'conv4',
    kind: 'direct',
    name: 'Ahmed Khan',
    status: 'online',
    preview: 'Okay, thanks!',
    time: '6:20 PM',
    unread: 0,
    autoTranslate: true,
    messages: [
      { id: 'm1', senderId: 'me', text: 'I sent the meeting notes to your email.', time: '6:15 PM', type: 'text', status: 'read' },
      { id: 'm2', senderId: 'c2', text: 'شکریہ! Got them.', time: '6:18 PM', type: 'text', translation: 'Thank you! Got them.' },
      { id: 'm3', senderId: 'c2', text: 'Okay, thanks!', time: '6:20 PM', type: 'text' },
    ],
  },
  {
    id: 'conv5',
    kind: 'direct',
    name: 'Maria Gonzalez',
    status: 'last seen today at 11:02 AM',
    preview: 'Great! Let’s connect.',
    time: 'Tue',
    unread: 0,
    autoTranslate: true,
    messages: [
      { id: 'm1', senderId: 'c3', text: 'Hola Tanvir, I loved your presentation.', time: '4:02 PM', type: 'text' },
      { id: 'm2', senderId: 'me', text: 'Thanks Maria! Your research helped a lot.', time: '4:10 PM', type: 'text', status: 'read' },
      { id: 'm3', senderId: 'c3', text: 'Great! Let’s connect.', time: '4:12 PM', type: 'text' },
    ],
  },
  {
    id: 'conv6',
    kind: 'group',
    name: 'Team TalkMora',
    memberCount: 8,
    status: '8 members',
    preview: 'Welcome to TalkMora!',
    time: 'Mon',
    unread: 0,
    autoTranslate: true,
    messages: [
      { id: 'm1', senderId: 'c4', text: 'Welcome to TalkMora! 🌍', time: '10:00 AM', type: 'text' },
      { id: 'm2', senderId: 'c4', text: 'みんな、よろしくお願いします。', time: '10:01 AM', type: 'text', translation: 'Everyone, looking forward to working with you.' },
      { id: 'm3', senderId: 'me', text: 'Glad to be here! Speak Freely. Connect Globally.', time: '10:05 AM', type: 'text', status: 'read' },
    ],
  },
]

export const calls: DemoCall[] = [
  { id: 'call1', contactId: 'c1', name: 'Ayesha Rahman', type: 'video', direction: 'incoming', time: 'Today, 10:30 AM', duration: '24 min' },
  { id: 'call2', contactId: 'c2', name: 'Ahmed Khan', type: 'audio', direction: 'outgoing', time: 'Today, 9:05 AM', duration: '8 min' },
  { id: 'call3', contactId: 'c3', name: 'Maria Gonzalez', type: 'video', direction: 'missed', time: 'Yesterday, 8:15 PM', duration: '—' },
  { id: 'call4', contactId: 'c4', name: 'Kenji Watanabe', type: 'audio', direction: 'incoming', time: 'Yesterday, 2:40 PM', duration: '41 min' },
  { id: 'call5', contactId: 'c6', name: 'Hasan Rahman', type: 'audio', direction: 'outgoing', time: 'Monday, 11:25 AM', duration: '6 min' },
  { id: 'call6', contactId: 'c5', name: 'Fatima Al-Rashid', type: 'video', direction: 'incoming', time: 'Monday, 4:00 PM', duration: '53 min' },
  { id: 'call7', contactId: 'c8', name: 'Priya Patel', type: 'audio', direction: 'missed', time: 'Sunday, 6:45 PM', duration: '—' },
]

export const groups: DemoGroup[] = [
  { id: 'g1', name: 'Global Friends', description: 'Weekend trip planning and good vibes across time zones.', memberCount: 3, lastActive: '9:24 PM', conversationId: 'conv1' },
  { id: 'g2', name: 'Dhaka Group', description: 'Designers and builders in Dhaka — meetups, critique and coffee.', memberCount: 12, lastActive: '7:30 PM', conversationId: 'conv3' },
  { id: 'g3', name: 'Team TalkMora', description: 'The team building TalkMora. Speak Freely. Connect Globally.', memberCount: 8, lastActive: 'Monday', conversationId: 'conv6' },
  { id: 'g4', name: 'Tokyo ↔ Dhaka Exchange', description: 'Language exchange and culture between our Tokyo and Dhaka friends.', memberCount: 5, lastActive: 'Yesterday', conversationId: 'conv6' },
]

export const translationHistory: DemoTranslationHistoryItem[] = [
  { id: 't1', from: 'bn', to: 'en', input: 'ভেন্যু কনফার্ম হয়ে গেছে!', output: 'The venue is confirmed!', time: '7:10 PM' },
  { id: 't2', from: 'es', to: 'en', input: '¡Sí! Ya reservé los boletos.', output: 'Yes! I already booked the tickets.', time: '9:22 PM' },
  { id: 't3', from: 'ja', to: 'en', input: 'みんな、よろしくお願いします。', output: 'Everyone, looking forward to working with you.', time: 'Monday' },
  { id: 't4', from: 'en', to: 'ar', input: 'Thank you', output: 'شكرا لك', time: 'Monday' },
]

export const voiceSessions: DemoVoiceSession[] = [
  {
    id: 'vs1',
    from: 'bn',
    to: 'en',
    duration: '0:12',
    time: 'Today, 8:39 AM',
    transcript: 'আজকের মিটিং কি তিনটায় শুরু হবে?',
    translation: 'Will today’s meeting start at three?',
  },
  {
    id: 'vs2',
    from: 'en',
    to: 'es',
    duration: '0:08',
    time: 'Yesterday, 6:20 PM',
    transcript: 'Where is the airport?',
    translation: '¿Dónde está el aeropuerto?',
  },
  {
    id: 'vs3',
    from: 'ja',
    to: 'en',
    duration: '0:15',
    time: 'Monday, 11:05 AM',
    transcript: '今日のデモ、素晴らしかったです。',
    translation: 'Today’s demo was wonderful.',
  },
]

/** Group member labels used in chat headers and the group list. */
export const GROUP_MEMBER_NAMES: Record<string, string[]> = {
  'Global Friends': ['Ayesha Rahman', 'Ahmed Khan', 'You'],
  'Dhaka Group': ['Hasan Rahman', 'Ayesha Rahman', 'Priya Patel', '+9'],
  'Team TalkMora': ['Kenji Watanabe', 'Lina Chen', 'Maria Gonzalez', '+5'],
  'Tokyo ↔ Dhaka Exchange': ['Kenji Watanabe', 'Yuki Tanaka', 'Hasan Rahman', '+2'],
}
