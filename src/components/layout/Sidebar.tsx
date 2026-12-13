import { NavLink } from 'react-router-dom'
import { X, Sparkles } from 'lucide-react'
import { NAV_SECTIONS } from '../../lib/navigation'
import { currentUser } from '../../lib/demo-data'
import { cn } from '../../lib/utils'
import { BrandLogo } from '../Brand'
import { Avatar } from '../ui/Avatar'
import { IconButton } from '../ui/IconButton'

interface SidebarProps {
  /** Mobile drawer open state. */
  drawerOpen: boolean
  onCloseDrawer: () => void
}

export function Sidebar({ drawerOpen, onCloseDrawer }: SidebarProps) {
  return (
    <>
      {/* Mobile backdrop */}
      {drawerOpen ? (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onCloseDrawer}
          className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-sm animate-fade-in lg:hidden"
        />
      ) : null}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-[272px] flex-col border-r border-line bg-surface transition-transform duration-300 ease-out',
          'lg:translate-x-0',
          drawerOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full',
        )}
      >
        {/* Brand */}
        <div className="flex items-center justify-between px-5 pb-4 pt-5">
          <BrandLogo />
          <IconButton label="Close menu" icon={<X className="h-5 w-5" />} className="lg:hidden" onClick={onCloseDrawer} />
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-6 overflow-y-auto px-3 pb-4">
          {NAV_SECTIONS.map((section) => (
            <div key={section.label}>
              <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
                {section.label}
              </p>
              <ul className="space-y-1">
                {section.items.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.to === '/'}
                      onClick={onCloseDrawer}
                      className={({ isActive }) =>
                        cn(
                          'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 tm-focus',
                          isActive
                            ? 'bg-primary/[0.12] text-primary shadow-[inset_0_0_0_1px] shadow-primary/20'
                            : 'text-ink-secondary hover:bg-ink/[0.05] hover:text-ink',
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <item.icon
                            className={cn(
                              'h-[18px] w-[18px] transition-transform duration-200 group-hover:scale-110',
                              isActive ? 'text-primary' : 'text-ink-muted group-hover:text-ink-secondary',
                            )}
                          />
                          {item.label}
                        </>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        {/* Upgrade / status card */}
        <div className="mx-3 mb-3 rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/[0.12] via-primary/[0.06] to-accent/[0.08] p-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <p className="text-xs font-semibold text-ink">Foundation build</p>
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-ink-secondary">
            UI & navigation are live. Supabase auth, real translation and calls arrive in the next build
            batches.
          </p>
        </div>

        {/* User card */}
        <NavLink
          to="/profile"
          onClick={onCloseDrawer}
          className={({ isActive }) =>
            cn(
              'mx-3 mb-4 flex items-center gap-3 rounded-2xl border border-line px-3 py-3 transition-colors duration-200 tm-focus hover:border-primary/40 hover:bg-primary/[0.05]',
              isActive && 'border-primary/40 bg-primary/[0.06]',
            )
          }
        >
          <Avatar name={currentUser.name} size="sm" status="online" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ink">{currentUser.name}</p>
            <p className="truncate text-[11px] text-ink-muted">{currentUser.handle}</p>
          </div>
        </NavLink>
      </aside>
    </>
  )
}
