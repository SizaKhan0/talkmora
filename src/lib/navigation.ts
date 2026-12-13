import {
  MessagesSquare,
  Languages,
  Mic,
  Phone,
  Users,
  UserRound,
  Settings,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
}

/** Primary navigation — kept intentionally small and simple. */
export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Chats', icon: MessagesSquare },
  { to: '/translation', label: 'Translation', icon: Languages },
  { to: '/voice', label: 'Voice', icon: Mic },
  { to: '/calls', label: 'Calls', icon: Phone },
  { to: '/contacts', label: 'Contacts', icon: Users },
  { to: '/groups', label: 'Groups', icon: UserRound },
  { to: '/settings', label: 'Settings', icon: Settings },
]

/** Bottom tab bar on mobile (Groups & Settings live in the top-right menu). */
export const MOBILE_TABS: NavItem[] = [
  { to: '/', label: 'Chats', icon: MessagesSquare },
  { to: '/translation', label: 'Translation', icon: Languages },
  { to: '/voice', label: 'Voice', icon: Mic },
  { to: '/calls', label: 'Calls', icon: Phone },
  { to: '/contacts', label: 'Contacts', icon: Users },
]
