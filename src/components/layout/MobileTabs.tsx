import { NavLink } from 'react-router-dom'
import { MOBILE_TABS } from '../../lib/navigation'
import { cn } from '../../lib/utils'

/** WhatsApp-style bottom tab bar for phones. */
export function MobileTabs() {
  return (
    <nav
      aria-label="Primary mobile navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface md:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <ul className="flex items-stretch">
        {MOBILE_TABS.map((item) => (
          <li key={item.to} className="flex-1">
            <NavLink
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                cn(
                  'tm-focus flex flex-col items-center gap-0.5 py-2 text-[10px] font-medium transition-colors duration-150',
                  isActive ? 'text-primary' : 'text-ink-muted',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon
                    className={cn('h-5 w-5 transition-transform duration-150', isActive && 'scale-110')}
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
