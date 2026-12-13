import { NavLink } from 'react-router-dom'
import { LayoutDashboard, MessagesSquare, Languages, Phone, Settings } from 'lucide-react'
import { cn } from '../../lib/utils'

const ITEMS = [
  { to: '/', label: 'Home', icon: LayoutDashboard, end: true },
  { to: '/messages', label: 'Messages', icon: MessagesSquare, end: false },
  { to: '/translation', label: 'Translate', icon: Languages, end: false },
  { to: '/calls', label: 'Calls', icon: Phone, end: false },
  { to: '/settings', label: 'Settings', icon: Settings, end: false },
] as const

/** Bottom tab bar for phones and small tablets. */
export function MobileNav() {
  return (
    <nav
      aria-label="Primary mobile navigation"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 backdrop-blur-xl lg:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <ul className="flex items-stretch justify-around px-2 py-1.5">
        {ITEMS.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[10px] font-medium transition-colors duration-200 tm-focus',
                  isActive ? 'text-primary' : 'text-ink-muted',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon
                    className={cn('h-5 w-5 transition-transform duration-200', isActive && 'scale-110')}
                  />
                  {item.label}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
