import { NavLink, useNavigate } from 'react-router-dom'
import { Crown } from 'lucide-react'
import { NAV_ITEMS } from '../../lib/navigation'
import { cn } from '../../lib/utils'
import { BrandLogo } from '../Brand'
import { showToast } from '../ui/Toast'
import { UserChipMenu } from './UserControls'

/**
 * Left navigation rail — Deep Navy brand surface with champagne accents,
 * the seven primary destinations, an upgrade card and the user chip.
 */
export function Sidebar() {
  const navigate = useNavigate()

  return (
    <aside
      className={cn(
        'fixed inset-y-0 left-0 z-40 hidden flex-col bg-navy',
        'w-[220px] md:flex md:w-[76px] lg:w-[220px]',
      )}
    >
      {/* Logo */}
      <div className="px-4 pb-3 pt-5 text-cream md:px-2 lg:px-4">
        <BrandLogo className="md:justify-center lg:justify-start" />
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2 md:px-2 lg:px-3">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            title={item.label}
            className={({ isActive }) =>
              cn(
                'tm-focus group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-150',
                'md:justify-center md:px-0 lg:justify-start lg:px-3',
                isActive
                  ? 'bg-cream/12 text-cream'
                  : 'text-cream/65 hover:bg-cream/[0.08] hover:text-cream',
              )
            }
          >
            {({ isActive }) => (
              <>
                <item.icon
                  className={cn(
                    'h-[22px] w-[22px] shrink-0 transition-transform duration-150 group-hover:scale-105',
                    isActive ? 'text-bronze-light' : '',
                  )}
                />
                <span className="md:hidden lg:inline">{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Upgrade card */}
      <div className="px-3 pb-2 md:hidden lg:block">
        <button
          type="button"
          onClick={() =>
            showToast(
              'TalkMora Premium is coming soon',
              'No payment or billing is enabled in this build. Future plans will appear here when accounts are ready.',
            )
          }
          className="tm-focus flex w-full flex-col items-center gap-1 rounded-xl bg-cream/[0.09] px-3 py-3 text-cream transition-colors hover:bg-cream/[0.16]"
        >
          <Crown className="h-5 w-5 text-bronze-light" />
          <span className="text-[11px] font-semibold leading-tight">
            Upgrade to
            <br />
            Premium
          </span>
        </button>
      </div>

      {/* User chip */}
      <div className="border-t border-cream/15 p-2 md:px-1.5 lg:p-2">
        <UserChipMenu onNavigate={navigate} />
      </div>
    </aside>
  )
}
