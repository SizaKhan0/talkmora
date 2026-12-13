import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronDown, LogIn, LogOut, Moon, Settings as SettingsIcon, Sun, UserPlus, UserRound, Users, MoreVertical } from 'lucide-react'
import { currentUser } from '../../lib/demo-data'
import { useAuth } from '../../lib/auth'
import { useTheme } from '../../lib/theme'
import { cn } from '../../lib/utils'
import { showToast } from '../ui/Toast'
import { Avatar } from '../ui/Avatar'

/** Display identity: real profile when signed in, demo user otherwise. */
function useDisplayUser() {
  const { mode, user, profile, signOut } = useAuth()
  const displayName = profile?.displayName || user?.email?.split('@')[0] || currentUser.name
  const photo = profile?.photoUrl ?? undefined
  const email = user?.email ?? currentUser.email

  async function handleSignOut() {
    if (mode === 'live') {
      await signOut()
    } else {
      showToast(
        'Sign out is not connected yet',
        'No Supabase account is configured in this environment, so there is no session to sign out of. Add the Supabase variables to .env.local to enable real accounts.',
      )
    }
  }

  return { displayName, photo, email, handleSignOut }
}

/**
 * The top-right control cluster from the reference design:
 * theme switch, avatar with status dot, and an options menu.
 */
export function UserControls({ className }: { className?: string }) {
  const { resolved, setTheme } = useTheme()
  const { displayName, photo } = useDisplayUser()

  return (
    <div className={cn('flex items-center gap-1.5', className)}>
      <button
        type="button"
        aria-label={`Theme: ${resolved} — click to switch`}
        title={`Theme: ${resolved} — click to switch`}
        onClick={() => setTheme(resolved === 'dark' ? 'light' : 'dark')}
        className="tm-focus flex h-10 w-10 items-center justify-center rounded-full text-ink-secondary transition-colors hover:bg-ink/[0.06] hover:text-ink"
      >
        {resolved === 'dark' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
      </button>

      <div className="relative">
        <Avatar name={displayName} photo={photo} size="sm" status="online" className="ring-2 ring-transparent" />
      </div>

      <OptionsMenu />
    </div>
  )
}

function OptionsMenu() {
  const { handleSignOut } = useDisplayUser()
  const { mode } = useAuth()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label="More options"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="tm-focus flex h-10 w-8 items-center justify-center rounded-full text-ink-secondary transition-colors hover:bg-ink/[0.06] hover:text-ink"
      >
        <MoreVertical className="h-5 w-5" />
      </button>

      {open ? (
        <div className="absolute right-0 top-11 z-50 w-48 overflow-hidden rounded-xl border border-line bg-surface py-1.5 shadow-pop animate-scale-in">
          <MenuItem
            icon={<Users className="h-4 w-4" />}
            label="Contacts"
            onClick={() => {
              navigate('/contacts')
              setOpen(false)
            }}
          />
          <MenuItem
            icon={<UserRound className="h-4 w-4" />}
            label="Groups"
            onClick={() => {
              navigate('/groups')
              setOpen(false)
            }}
          />
          <MenuItem
            icon={<SettingsIcon className="h-4 w-4" />}
            label="Settings"
            onClick={() => {
              navigate('/settings')
              setOpen(false)
            }}
          />
          {mode === 'demo' ? (
            <>
              <MenuItem
                icon={<LogIn className="h-4 w-4" />}
                label="Sign in"
                onClick={() => {
                  navigate('/login')
                  setOpen(false)
                }}
              />
              <MenuItem
                icon={<UserPlus className="h-4 w-4" />}
                label="Create account"
                onClick={() => {
                  navigate('/register')
                  setOpen(false)
                }}
              />
            </>
          ) : (
            <>
              <div className="my-1.5 border-t border-line" />
              <MenuItem
                icon={<LogOut className="h-4 w-4 text-danger" />}
                label={<span className="text-danger">Sign out</span>}
                onClick={() => {
                  setOpen(false)
                  void handleSignOut()
                }}
              />
            </>
          )}
        </div>
      ) : null}
    </div>
  )
}

function MenuItem({
  icon,
  label,
  onClick,
}: {
  icon: React.ReactNode
  label: React.ReactNode
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="tm-focus flex w-full items-center gap-2.5 px-4 py-2 text-left text-sm text-ink-secondary transition-colors hover:bg-ink/[0.05] hover:text-ink"
    >
      <span className="text-ink-muted">{icon}</span>
      {label}
    </button>
  )
}

/** Small helper used in the sidebar user chip. */
export function UserChipMenu({ onNavigate }: { onNavigate: (to: string) => void }) {
  const { displayName, photo, handleSignOut } = useDisplayUser()
  const { mode } = useAuth()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label="User menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="tm-focus flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left transition-colors hover:bg-ink/[0.05]"
      >
        <Avatar name={displayName} photo={photo} size="sm" status="online" />
        <div className="min-w-0 flex-1 lg:block hidden">
          <p className="truncate text-[13px] font-semibold text-cream">{displayName}</p>
          <p className="flex items-center gap-1 text-[11px] text-cream/80">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden /> Online
          </p>
        </div>
        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-cream/60" />
      </button>

      {open ? (
        <div className="absolute bottom-12 left-0 z-50 w-48 overflow-hidden rounded-xl border border-line bg-surface py-1.5 shadow-pop animate-scale-in">
          <MenuItem
            icon={<SettingsIcon className="h-4 w-4" />}
            label="Settings"
            onClick={() => {
              onNavigate('/settings')
              setOpen(false)
            }}
          />
          <MenuItem
            icon={<UserRound className="h-4 w-4" />}
            label="Profile"
            onClick={() => {
              onNavigate('/settings')
              setOpen(false)
            }}
          />
          {mode === 'demo' ? (
            <>
              <MenuItem
                icon={<LogIn className="h-4 w-4" />}
                label="Sign in"
                onClick={() => {
                  onNavigate('/login')
                  setOpen(false)
                }}
              />
              <MenuItem
                icon={<UserPlus className="h-4 w-4" />}
                label="Create account"
                onClick={() => {
                  onNavigate('/register')
                  setOpen(false)
                }}
              />
            </>
          ) : (
            <>
              <div className="my-1.5 border-t border-line" />
              <MenuItem
                icon={<LogOut className="h-4 w-4 text-danger" />}
                label={<span className="text-danger">Sign out</span>}
                onClick={() => {
                  setOpen(false)
                  void handleSignOut()
                }}
              />
            </>
          )}
        </div>
      ) : null}
    </div>
  )
}
