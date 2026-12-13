/**
 * Realistic demo content for the TalkMora UI foundation.
 *
 * All data below is fictional sample content used to demonstrate the interface.
 * No real user data, accounts or conversations are involved.
 */

export interface DemoUser {
  id: string
  name: string
  handle: string
  role: string
  location: string
  email: string
  bio: string
  languages: { code: string; level: string }[]
}

export interface DemoContact {
  id: string
  name: string
  role: string
  location: string
  languages: string[]
  status: 'online' | 'away' | 'busy' | 'offline'
  favorite: boolean
  email: string
}

export interface DemoMessage {
  id: string
  /** 'me' for the current user, otherwise a contact/user id. */
  senderId: string
  text: string
  time: string
  type: 'text' | 'voice' | 'image'
  /** Sample translation shown when the user taps "Translate" (labelled demo). */
  translation?: string
  translationLang?: string
  voiceDuration?: string
  imageLabel?: string
  status?: 'sent' | 'delivered' | 'read'
}

export interface DemoConversation {
  id: string
  kind: 'direct' | 'group'
  name: string
  /** For groups. */
  memberIds?: string[]
  memberCount?: number
  preview: string
  time: string
  unread: number
  online?: boolean
  pinned?: boolean
  messages: DemoMessage[]
  autoTranslateTo?: string
}

export interface DemoCall {
  id: string
  contactId: string
  type: 'audio' | 'video'
  direction: 'incoming' | 'outgoing' | 'missed'
  time: string
  duration: string
}

export interface DemoGroup {
  id: string
  name: string
  description: string
  memberIds: string[]
  tint: string
  lastActive: string
  sharedMedia: number
  conversationId: string
}

export interface DemoMediaItem {
  id: string
  name: string
  kind: 'image' | 'video' | 'audio' | 'doc'
  size: string
  sharedBy: string
  date: string
  tint: string
}

export interface DemoNotification {
  id: string
  title: string
  body: string
  time: string
  read: boolean
  tone: 'message' | 'call' | 'system' | 'translation'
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

export interface DemoCaptionLine {
  id: string
  speaker: string
  speakerId: string
  lang: string
  text: string
  translation: string
  time: string
}

export const currentUser: DemoUser = {
  id: 'me',
  name: 'Tanvir Ahmed',
  handle: '@tanvir',
  role: 'Product Designer',
  location: 'Dhaka, Bangladesh',
  email: 'tanvir@talkmora.demo',
  bio: 'Designing calm, multilingual products. I work across Bangla, English and Hindi — and I am learning Japanese.',
  languages: [
    { code: 'bn', level: 'Native' },
    { code: 'en', level: 'Fluent' },
    { code: 'hi', level: 'Conversational' },
    { code: 'ja', level: 'Learning' },
  ],
}

export const contacts: DemoContact[] = [
  { id: 'c1', name: 'Aarav Sharma', role: 'Software Engineer', location: 'Bengaluru, India', languages: ['hi', 'en'], status: 'online', favorite: true, email: 'aarav@talkmora.demo' },
  { id: 'c2', name: 'Fatima Al-Rashid', role: 'Marketing Lead', location: 'Dubai, UAE', languages: ['ar', 'en', 'fr'], status: 'online', favorite: true, email: 'fatima@talkmora.demo' },
  { id: 'c3', name: 'Sofía Ramírez', role: 'UX Researcher', location: 'Madrid, Spain', languages: ['es', 'en'], status: 'away', favorite: true, email: 'sofia@talkmora.demo' },
  { id: 'c4', name: 'Kenji Watanabe', role: 'Engineering Manager', location: 'Tokyo, Japan', languages: ['ja', 'en'], status: 'offline', favorite: true, email: 'kenji@talkmora.demo' },
  { id: 'c5', name: 'Lina Chen', role: 'Data Scientist', location: 'Shanghai, China', languages: ['zh', 'en'], status: 'online', favorite: false, email: 'lina@talkmora.demo' },
  { id: 'c6', name: 'Omar Hassan', role: 'Finance Director', location: 'Cairo, Egypt', languages: ['ar', 'fr'], status: 'busy', favorite: false, email: 'omar@talkmora.demo' },
  { id: 'c7', name: 'Amélie Dubois', role: 'Content Strategist', location: 'Paris, France', languages: ['fr', 'es'], status: 'online', favorite: false, email: 'amelie@talkmora.demo' },
  { id: 'c8', name: 'Priya Patel', role: 'Product Manager', location: 'Mumbai, India', languages: ['hi', 'en', 'ta'], status: 'away', favorite: false, email: 'priya@talkmora.demo' },
  { id: 'c9', name: 'Marco Rossi', role: 'Industrial Designer', location: 'Milan, Italy', languages: ['it', 'en'], status: 'offline', favorite: false, email: 'marco@talkmora.demo' },
  { id: 'c10', name: 'Yuki Tanaka', role: 'Localization Lead', location: 'Osaka, Japan', languages: ['ja', 'en'], status: 'online', favorite: false, email: 'yuki@talkmora.demo' },
  { id: 'c11', name: 'Elena Petrova', role: 'QA Engineer', location: 'Moscow, Russia', languages: ['ru', 'en'], status: 'offline', favorite: false, email: 'elena@talkmora.demo' },
  { id: 'c12', name: 'Hasan Rahman', role: 'Startup Founder', location: 'Chattogram, Bangladesh', languages: ['bn', 'en'], status: 'online', favorite: false, email: 'hasan@talkmora.demo' },
]

export const conversations: DemoConversation[] = [
  {
    id: 'conv1',
    kind: 'direct',
    name: 'Aarav Sharma',
    preview: 'The Hindi copy looks great — shipping it today.',
    time: '2m',
    unread: 2,
    online: true,
    pinned: true,
    autoTranslateTo: 'en',
    messages: [
      { id: 'm1', senderId: 'c1', text: 'Hi Tanvir! नमस्ते 👋', time: '09:12', type: 'text', translation: 'Hi Tanvir! Hello 👋', translationLang: 'en' },
      { id: 'm2', senderId: 'me', text: 'Hey Aarav! Ready for the localization review?', time: '09:14', type: 'text', status: 'read' },
      { id: 'm3', senderId: 'c1', text: 'हाँ, बिल्कुल। मैंने कल रात सब कुछ अपडेट कर दिया।', time: '09:15', type: 'text', translation: 'Yes, absolutely. I updated everything last night.', translationLang: 'en' },
      { id: 'm4', senderId: 'me', text: 'Perfect. Send me the final Hindi strings whenever you are free.', time: '09:17', type: 'text', status: 'read' },
      { id: 'm5', senderId: 'c1', text: '', time: '09:20', type: 'voice', voiceDuration: '0:14' },
      { id: 'm6', senderId: 'c1', text: 'The Hindi copy looks great — shipping it today.', time: '09:21', type: 'text', translation: 'हिंदी कॉपी बहुत बढ़िया लग रही है — आज ही भेज रहा हूँ।', translationLang: 'hi' },
    ],
  },
  {
    id: 'conv2',
    kind: 'group',
    name: 'Global Product Team',
    memberIds: ['c1', 'c2', 'c4', 'c5', 'c8'],
    memberCount: 12,
    preview: 'Fatima: The Arabic screenshots are uploaded ✅',
    time: '18m',
    unread: 5,
    pinned: true,
    autoTranslateTo: 'en',
    messages: [
      { id: 'm1', senderId: 'c4', text: 'みんな、おはようございます。今日のアジェンダを共有します。', time: '08:40', type: 'text', translation: 'Good morning everyone. I will share today’s agenda.', translationLang: 'en' },
      { id: 'm2', senderId: 'me', text: 'Thanks Kenji. I reviewed the Japanese screens last night — just two small comments.', time: '08:44', type: 'text', status: 'read' },
      { id: 'm3', senderId: 'c5', text: '我可以把中文翻译的更新发到频道里吗？', time: '08:51', type: 'text', translation: 'Can I post the Chinese translation updates in the channel?', translationLang: 'en' },
      { id: 'm4', senderId: 'me', text: 'Of course, go ahead 👍', time: '08:52', type: 'text', status: 'read' },
      { id: 'm5', senderId: 'c2', text: 'The Arabic screenshots are uploaded ✅', time: '09:05', type: 'text', translation: 'تم رفع لقطات الشاشة العربية ✅', translationLang: 'ar' },
    ],
  },
  {
    id: 'conv3',
    kind: 'direct',
    name: 'Sofía Ramírez',
    preview: '¿Puedes revisar el prototipo esta tarde?',
    time: '1h',
    unread: 0,
    autoTranslateTo: 'en',
    messages: [
      { id: 'm1', senderId: 'c3', text: 'Hola Tanvir, ¿cómo estás?', time: 'Yesterday', type: 'text', translation: 'Hi Tanvir, how are you?', translationLang: 'en' },
      { id: 'm2', senderId: 'me', text: '¡Muy bien, gracias! Working on the new dashboard.', time: 'Yesterday', type: 'text', status: 'read' },
      { id: 'm3', senderId: 'c3', text: '¿Puedes revisar el prototipo esta tarde?', time: '10:02', type: 'text', translation: 'Can you review the prototype this afternoon?', translationLang: 'en' },
    ],
  },
  {
    id: 'conv4',
    kind: 'direct',
    name: 'Fatima Al-Rashid',
    preview: 'شكراً جزيلاً! The campaign plan is approved 🎉',
    time: '3h',
    unread: 1,
    online: true,
    autoTranslateTo: 'en',
    messages: [
      { id: 'm1', senderId: 'me', text: 'Hi Fatima, did the team review the campaign plan?', time: '07:30', type: 'text', status: 'read' },
      { id: 'm2', senderId: 'c2', text: 'نعم، راجعناه جميعاً وأحببناه.', time: '07:41', type: 'text', translation: 'Yes, we all reviewed it and loved it.', translationLang: 'en' },
      { id: 'm3', senderId: 'c2', text: 'شكراً جزيلاً! The campaign plan is approved 🎉', time: '07:42', type: 'text', translation: 'Thank you so much! The campaign plan is approved 🎉', translationLang: 'en' },
    ],
  },
  {
    id: 'conv5',
    kind: 'group',
    name: 'Dhaka Design Circle',
    memberIds: ['c12', 'c8', 'c3'],
    memberCount: 8,
    preview: 'Hasan: Meetup venue confirmed for Friday 🎨',
    time: '5h',
    unread: 0,
    autoTranslateTo: 'en',
    messages: [
      { id: 'm1', senderId: 'c12', text: 'শুক্রবারের মিটআপের ভেন্যু কনফার্ম হয়ে গেছে!', time: 'Yesterday', type: 'text', translation: 'The venue for Friday’s meetup is confirmed!', translationLang: 'en' },
      { id: 'm2', senderId: 'me', text: 'দারুণ! কয়জন আসছে এখন পর্যন্ত?', time: 'Yesterday', type: 'text', status: 'read' },
      { id: 'm3', senderId: 'c12', text: 'Meetup venue confirmed for Friday 🎨', time: 'Yesterday', type: 'text', translation: 'শুক্রবারের মিটআপের ভেন্যু কনফার্ম 🎨', translationLang: 'bn' },
    ],
  },
  {
    id: 'conv6',
    kind: 'direct',
    name: 'Kenji Watanabe',
    preview: 'Talk tomorrow — お疲れ様でした!',
    time: '1d',
    unread: 0,
    autoTranslateTo: 'en',
    messages: [
      { id: 'm1', senderId: 'c4', text: '今日のデモ、素晴らしかったです。', time: 'Yesterday', type: 'text', translation: 'Today’s demo was wonderful.', translationLang: 'en' },
      { id: 'm2', senderId: 'me', text: 'Thank you, Kenji! See you at the sync tomorrow.', time: 'Yesterday', type: 'text', status: 'read' },
      { id: 'm3', senderId: 'c4', text: 'Talk tomorrow — お疲れ様でした!', time: 'Yesterday', type: 'text', translation: 'Talk tomorrow — great work today!', translationLang: 'en' },
    ],
  },
  {
    id: 'conv7',
    kind: 'direct',
    name: 'Lina Chen',
    preview: 'The dataset summary is ready for review.',
    time: '2d',
    unread: 0,
    messages: [
      { id: 'm1', senderId: 'c5', text: 'Hi Tanvir, the dataset summary is ready for review.', time: 'Tuesday', type: 'text', translation: '你好 Tanvir，数据集摘要已经可以审核了。', translationLang: 'zh' },
      { id: 'm2', senderId: 'me', text: 'Great, I will look at it this week.', time: 'Tuesday', type: 'text', status: 'read' },
    ],
  },
]

export const calls: DemoCall[] = [
  { id: 'call1', contactId: 'c1', type: 'video', direction: 'incoming', time: 'Today, 09:30', duration: '24 min' },
  { id: 'call2', contactId: 'c2', type: 'audio', direction: 'outgoing', time: 'Today, 08:15', duration: '8 min' },
  { id: 'call3', contactId: 'c4', type: 'video', direction: 'missed', time: 'Today, 07:02', duration: '—' },
  { id: 'call4', contactId: 'c3', type: 'audio', direction: 'incoming', time: 'Yesterday, 18:40', duration: '41 min' },
  { id: 'call5', contactId: 'c5', type: 'video', direction: 'outgoing', time: 'Yesterday, 15:10', duration: '12 min' },
  { id: 'call6', contactId: 'c12', type: 'audio', direction: 'missed', time: 'Yesterday, 11:25', duration: '—' },
  { id: 'call7', contactId: 'c8', type: 'video', direction: 'incoming', time: 'Monday, 16:00', duration: '53 min' },
  { id: 'call8', contactId: 'c6', type: 'audio', direction: 'outgoing', time: 'Monday, 10:45', duration: '6 min' },
]

export const groups: DemoGroup[] = [
  {
    id: 'g1',
    name: 'Global Product Team',
    description: 'Cross-timezone product squad — design, engineering and localization.',
    memberIds: ['c1', 'c2', 'c4', 'c5', 'c8'],
    tint: 'from-indigo-500 to-violet-500',
    lastActive: '18m ago',
    sharedMedia: 146,
    conversationId: 'conv2',
  },
  {
    id: 'g2',
    name: 'Dhaka Design Circle',
    description: 'A community of designers in Dhaka — meetups, critique and coffee.',
    memberIds: ['c12', 'c8', 'c3'],
    tint: 'from-emerald-500 to-teal-400',
    lastActive: '5h ago',
    sharedMedia: 89,
    conversationId: 'conv5',
  },
  {
    id: 'g3',
    name: 'Tokyo ↔ Dhaka Exchange',
    description: 'Language exchange and culture between our Tokyo and Dhaka offices.',
    memberIds: ['c4', 'c10', 'c12'],
    tint: 'from-rose-500 to-pink-500',
    lastActive: 'Yesterday',
    sharedMedia: 42,
    conversationId: 'conv6',
  },
  {
    id: 'g4',
    name: 'Localization Guild',
    description: 'Everyone who cares about words, tone and translation quality.',
    memberIds: ['c10', 'c7', 'c3', 'c11'],
    tint: 'from-amber-500 to-orange-500',
    lastActive: '2 days ago',
    sharedMedia: 214,
    conversationId: 'conv2',
  },
]

export const mediaItems: DemoMediaItem[] = [
  { id: 'med1', name: 'dashboard-dark.png', kind: 'image', size: '2.4 MB', sharedBy: 'Aarav Sharma', date: 'Today', tint: 'from-indigo-500 to-violet-500' },
  { id: 'med2', name: 'onboarding-flow.mp4', kind: 'video', size: '48 MB', sharedBy: 'Sofía Ramírez', date: 'Today', tint: 'from-sky-500 to-cyan-400' },
  { id: 'med3', name: 'voice-note-042.m4a', kind: 'audio', size: '1.1 MB', sharedBy: 'Fatima Al-Rashid', date: 'Yesterday', tint: 'from-emerald-500 to-teal-400' },
  { id: 'med4', name: 'brand-refresh.png', kind: 'image', size: '3.8 MB', sharedBy: 'Marco Rossi', date: 'Yesterday', tint: 'from-rose-500 to-pink-500' },
  { id: 'med5', name: 'team-photo-tokyo.jpg', kind: 'image', size: '5.2 MB', sharedBy: 'Kenji Watanabe', date: 'Monday', tint: 'from-amber-500 to-orange-500' },
  { id: 'med6', name: 'demo-recording.mp4', kind: 'video', size: '112 MB', sharedBy: 'Lina Chen', date: 'Monday', tint: 'from-violet-500 to-fuchsia-500' },
  { id: 'med7', name: 'icon-set-v2.png', kind: 'image', size: '890 KB', sharedBy: 'Priya Patel', date: 'Last week', tint: 'from-blue-500 to-indigo-500' },
  { id: 'med8', name: 'interview-audio.m4a', kind: 'audio', size: '18 MB', sharedBy: 'Yuki Tanaka', date: 'Last week', tint: 'from-teal-500 to-emerald-400' },
]

export const files: DemoMediaItem[] = [
  { id: 'f1', name: 'TalkMora-Roadmap-Q1.pdf', kind: 'doc', size: '4.2 MB', sharedBy: 'Priya Patel', date: 'Today', tint: 'from-rose-500 to-red-400' },
  { id: 'f2', name: 'Localization-Guide.docx', kind: 'doc', size: '1.8 MB', sharedBy: 'Yuki Tanaka', date: 'Yesterday', tint: 'from-blue-500 to-sky-400' },
  { id: 'f3', name: 'Pricing-Model.xlsx', kind: 'doc', size: '860 KB', sharedBy: 'Omar Hassan', date: 'Yesterday', tint: 'from-emerald-500 to-green-400' },
  { id: 'f4', name: 'Brand-Assets.zip', kind: 'doc', size: '236 MB', sharedBy: 'Marco Rossi', date: 'Monday', tint: 'from-amber-500 to-yellow-400' },
  { id: 'f5', name: 'User-Research-Notes.pdf', kind: 'doc', size: '2.1 MB', sharedBy: 'Sofía Ramírez', date: 'Monday', tint: 'from-violet-500 to-purple-400' },
  { id: 'f6', name: 'API-Contract-v3.pdf', kind: 'doc', size: '640 KB', sharedBy: 'Aarav Sharma', date: 'Last week', tint: 'from-slate-500 to-slate-400' },
]

export const notifications: DemoNotification[] = [
  { id: 'n1', title: 'Aarav Sharma sent a voice message', body: '“The Hindi copy looks great — shipping it today.”', time: '2m ago', read: false, tone: 'message' },
  { id: 'n2', title: '5 new messages in Global Product Team', body: 'Fatima uploaded the Arabic screenshots.', time: '18m ago', read: false, tone: 'message' },
  { id: 'n3', title: 'Missed call from Kenji Watanabe', body: 'Video call · Today, 07:02', time: '2h ago', read: false, tone: 'call' },
  { id: 'n4', title: 'Weekly translation summary ready', body: 'You translated 1,240 words across 6 languages this week (demo data).', time: '5h ago', read: true, tone: 'translation' },
  { id: 'n5', title: 'Workspace theme updated', body: 'TalkMora now supports a polished dark mode.', time: 'Yesterday', read: true, tone: 'system' },
]

export const translationHistory: DemoTranslationHistoryItem[] = [
  { id: 't1', from: 'bn', to: 'en', input: 'সুপ্রভাত', output: 'Good morning', time: '10m ago' },
  { id: 't2', from: 'en', to: 'ja', input: 'The meeting starts at three.', output: '会議は3時に始まります。', time: '1h ago' },
  { id: 't3', from: 'es', to: 'en', input: '¿Puedes revisar el prototipo esta tarde?', output: 'Can you review the prototype this afternoon?', time: '2h ago' },
  { id: 't4', from: 'en', to: 'ar', input: 'Thank you', output: 'شكرا لك', time: 'Yesterday' },
  { id: 't5', from: 'zh', to: 'en', input: '我可以把中文翻译的更新发到频道里吗？', output: 'Can I post the Chinese translation updates in the channel?', time: 'Yesterday' },
]

export const voiceSessions: DemoVoiceSession[] = [
  {
    id: 'vs1',
    from: 'bn',
    to: 'en',
    duration: '0:12',
    time: 'Today, 09:40',
    transcript: 'আজকের মিটিং কি তিনটায় শুরু হবে?',
    translation: 'Will today’s meeting start at three?',
  },
  {
    id: 'vs2',
    from: 'en',
    to: 'es',
    duration: '0:08',
    time: 'Yesterday, 16:20',
    transcript: 'Where is the airport?',
    translation: '¿Dónde está el aeropuerto?',
  },
  {
    id: 'vs3',
    from: 'ja',
    to: 'en',
    duration: '0:15',
    time: 'Yesterday, 11:05',
    transcript: '今日のデモ、素晴らしかったです。',
    translation: 'Today’s demo was wonderful.',
  },
]

export const liveCaptions: DemoCaptionLine[] = [
  { id: 'lc1', speaker: 'Kenji Watanabe', speakerId: 'c4', lang: 'ja', text: '今日のアジェンダは三つあります。', translation: 'There are three items on today’s agenda.', time: '09:02' },
  { id: 'lc2', speaker: 'Fatima Al-Rashid', speakerId: 'c2', lang: 'ar', text: 'سأبدأ بتحديث التسويق.', translation: 'I will start with the marketing update.', time: '09:03' },
  { id: 'lc3', speaker: 'Tanvir Ahmed', speakerId: 'me', lang: 'en', text: 'Sounds good — I have the design review after that.', translation: 'Sounds good — I have the design review after that.', time: '09:03' },
  { id: 'lc4', speaker: 'Lina Chen', speakerId: 'c5', lang: 'zh', text: '数据报告已经准备好了。', translation: 'The data report is ready.', time: '09:04' },
  { id: 'lc5', speaker: 'Aarav Sharma', speakerId: 'c1', lang: 'hi', text: 'इंजीनियरिंग अपडेट कल भेजूँगा।', translation: 'I will send the engineering update tomorrow.', time: '09:05' },
  { id: 'lc6', speaker: 'Kenji Watanabe', speakerId: 'c4', lang: 'ja', text: 'では、デザインの話に移りましょう。', translation: 'Then let’s move on to the design discussion.', time: '09:06' },
]

/** People in the live room preview. */
export const liveParticipants = [
  { id: 'c4', name: 'Kenji Watanabe', lang: 'Japanese', speaking: true },
  { id: 'c2', name: 'Fatima Al-Rashid', lang: 'Arabic', speaking: false },
  { id: 'me', name: 'Tanvir Ahmed (You)', lang: 'Bangla', speaking: false },
  { id: 'c5', name: 'Lina Chen', lang: 'Chinese', speaking: false },
]

/** Favorite languages shown on the dashboard. */
export const favoriteLanguages = ['bn', 'en', 'ja', 'ar', 'hi', 'es']

/** Simple dashboard stats (demo figures). */
export const dashboardStats = [
  { label: 'Active conversations', value: '12', hint: '+3 this week' },
  { label: 'Words translated', value: '1,240', hint: 'across 6 languages' },
  { label: 'Call minutes', value: '186', hint: '+24% vs last week' },
  { label: 'Languages in use', value: '6', hint: 'Bangla → Japanese most used' },
]
