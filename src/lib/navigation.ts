import {
  LayoutDashboard,
  MessagesSquare,
  Languages,
  Mic2,
  Radio,
  Phone,
  Users,
  UserRound,
  FolderOpen,
  Settings,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
}

export interface NavSection {
  label: string
  items: NavItem[]
}

export const NAV_SECTIONS: NavSection[] = [
  {
    label: 'Overview',
    items: [{ to: '/', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'Communicate',
    items: [
      { to: '/messages', label: 'Messages', icon: MessagesSquare },
      { to: '/calls', label: 'Calls', icon: Phone },
      { to: '/live', label: 'Live Conversation', icon: Radio },
    ],
  },
  {
    label: 'Language',
    items: [
      { to: '/translation', label: 'Translation', icon: Languages },
      { to: '/voice-translation', label: 'Voice Translation', icon: Mic2 },
    ],
  },
  {
    label: 'Community',
    items: [
      { to: '/contacts', label: 'Contacts', icon: Users },
      { to: '/groups', label: 'Groups', icon: UserRound },
    ],
  },
  {
    label: 'Workspace',
    items: [
      { to: '/media', label: 'Media & Files', icon: FolderOpen },
      { to: '/settings', label: 'Settings', icon: Settings },
    ],
  },
]

/** Flat list used by search and mobile nav. */
export const ALL_NAV_ITEMS: NavItem[] = NAV_SECTIONS.flatMap((section) => section.items)

/** Page titles for the top bar (Profile lives behind the avatar menu). */
export const PAGE_TITLES: Record<string, string> = {
  '/': 'Dashboard',
  '/messages': 'Messages',
  '/translation': 'Translation',
  '/voice-translation': 'Voice Translation',
  '/live': 'Live Conversation',
  '/calls': 'Calls',
  '/contacts': 'Contacts',
  '/groups': 'Groups',
  '/media': 'Media & Files',
  '/settings': 'Settings',
  '/profile': 'Profile',
}
