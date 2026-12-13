import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Bell,
  Menu,
  Moon,
  Search,
  Sun,
  Monitor,
  LogOut,
  Settings as SettingsIcon,
  UserRound,
  ChevronDown,
  MessageSquare,
  Phone,
} from 'lucide-react'
import { PAGE_TITLES } from '../../lib/navigation'
import { contacts, conversations, notifications as demoNotifications, currentUser } from '../../lib/demo-data'
import { useTheme } from '../../lib/theme'
import { cn } from '../../lib/utils'
import { Avatar } from '../ui/Avatar'
import { Badge } from '../ui/Badge'
import { IconButton } from '../ui/IconButton'

interface TopBarProps {
  onOpenDrawer: () => void
}

export function TopBar({ onOpenDrawer }: TopBarProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const { resolved, setTheme } = useTheme()
  const pageTitle = PAGE_TITLES[location.pathname] ?? 'TalkMora'

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg/80 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <IconButton
          label="Open navigation"
          icon={<Menu className="h-5 w-5" />}
          onClick={onOpenDrawer}
          className="lg:hidden"
        />

        <div className="min-w-0">
          <h2 className="truncate text-base font-semibold tracking-tight text-ink lg:text-lg">
            {pageTitle}
          </h2>
        </div>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <GlobalSearch />

          {/* Theme switch: light → dark → system */}
          <button
            type="button"
            aria-label={`Theme: ${resolved} (click to change)`}
            title={`Theme: ${resolved} — click to switch`}
            onClick={() => setTheme(resolved === 'dark' ? 'light' : resolved === 'light' ? 'dark' : 'light')}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-line px-2.5 text-ink-secondary transition-all duration-200 tm-focus hover:border-primary/50 hover:bg-primary/5 hover:text-primary"
          >
            {resolved === 'dark' ? <Moon className="h-[18px] w-[18px]" /> : <Sun className="h-[18px] w-[18px]" />}
            <Monitor className="hidden h-3.5 w-3.5 opacity-40 sm:block" />
          </button>

          <NotificationMenu />

          <ProfileMenu onNavigate={navigate} />
        </div>
      </div>
    </header>
  )
}

/* ── Global search with quick results ─────────────────────────────────── */

function GlobalSearch() {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    const people = contacts
      .filter((c) => c.name.toLowerCase().includes(q) || c.location.toLowerCase().includes(q))
      .slice(0, 3)
      .map((c) => ({ id: c.id, title: c.name, sub: c.location, to: '/contacts', icon: UserRound }))
    const convos = conversations
      .filter((c) => c.name.toLowerCase().includes(q) || c.preview.toLowerCase().includes(q))
      .slice(0, 3)
      .map((c) => ({ id: c.id, title: c.name, sub: c.preview, to: '/messages', icon: MessageSquare }))
    return [...convos, ...people]
  }, [query])

  useEffect(() => {
    function onClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  return (
    <div ref={containerRef} className="relative hidden md:block">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" aria-hidden />
        <input
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          placeholder="Search people, conversations…"
          aria-label="Global search"
          className={cn(
            'h-10 w-56 rounded-xl border border-line bg-surface pl-9 pr-12 text-sm text-ink placeholder:text-ink-muted',
            'transition-all duration-200 tm-focus hover:border-ink-muted/60 focus:w-72 focus:border-primary/60',
            '[&::-webkit-search-cancel-button]:hidden',
          )}
        />
        <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md border border-line px-1.5 py-0.5 text-[10px] font-medium text-ink-muted">
          ⌘K
        </kbd>
      </div>

      {open && query.trim() ? (
        <div className="absolute right-0 top-12 w-80 overflow-hidden rounded-2xl border border-line bg-surface shadow-card animate-scale-in">
          {results.length > 0 ? (
            <ul className="p-2">
              {results.map((result) => (
                <li key={`${result.to}-${result.id}`}>
                  <button
                    type="button"
                    onClick={() => {
                      navigate(result.to)
                      setOpen(false)
                      setQuery('')
                    }}
                    className="tm-focus flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-ink/[0.05]"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <result.icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-ink">{result.title}</span>
                      <span className="block truncate text-xs text-ink-muted">{result.sub}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-4 py-6 text-center text-xs text-ink-muted">
              No matches in demo data for “{query}”.
            </p>
          )}
        </div>
      ) : null}
    </div>
  )
}

/* ── Notifications ────────────────────────────────────────────────────── */

function NotificationMenu() {
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState(demoNotifications)
  const containerRef = useRef<HTMLDivElement>(null)
  const unread = items.filter((item) => !item.read).length

  useEffect(() => {
    function onClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  return (
    <div ref={containerRef} className="relative">
      <IconButton
        label="Notifications"
        icon={
          <span className="relative">
            <Bell className="h-[18px] w-[18px]" />
            {unread > 0 ? (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[9px] font-bold text-white">
                {unread}
              </span>
            ) : null}
          </span>
        }
        onClick={() => setOpen((value) => !value)}
        active={open}
      />

      {open ? (
        <div className="absolute right-0 top-12 w-[340px] overflow-hidden rounded-2xl border border-line bg-surface shadow-card animate-scale-in">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <p className="text-sm font-semibold text-ink">Notifications</p>
            {unread > 0 ? (
              <button
                type="button"
                onClick={() => setItems((list) => list.map((item) => ({ ...item, read: true })))}
                className="tm-focus text-xs font-medium text-primary hover:text-primary-strong"
              >
                Mark all read
              </button>
            ) : null}
          </div>
          <ul className="max-h-96 overflow-y-auto p-2">
            {items.map((item) => (
              <li key={item.id}>
                <div
                  className={cn(
                    'flex gap-3 rounded-xl px-3 py-2.5 transition-colors',
                    item.read ? '' : 'bg-primary/[0.06]',
                  )}
                >
                  <span
                    className={cn(
                      'mt-1 h-2 w-2 shrink-0 rounded-full',
                      item.read ? 'bg-transparent' : 'bg-primary',
                    )}
                    aria-hidden
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-ink">{item.title}</p>
                    <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-ink-muted">{item.body}</p>
                    <p className="mt-1 text-[10px] text-ink-muted">{item.time}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <div className="border-t border-line px-4 py-2.5 text-center">
            <Badge tone="demo">Demo notifications</Badge>
          </div>
        </div>
      ) : null}
    </div>
  )
}

/* ── Profile menu ─────────────────────────────────────────────────────── */

function ProfileMenu({ onNavigate }: { onNavigate: (to: string) => void }) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label="Open profile menu"
        aria-expanded={open}
        className="tm-focus flex items-center gap-1.5 rounded-xl border border-line py-1 pl-1 pr-1.5 transition-colors hover:border-primary/40 hover:bg-primary/5 sm:pr-2"
      >
        <Avatar name={currentUser.name} size="xs" status="online" />
        <span className="hidden text-xs font-semibold text-ink sm:block">{currentUser.name.split(' ')[0]}</span>
        <ChevronDown className="h-3.5 w-3.5 text-ink-muted" />
      </button>

      {open ? (
        <div className="absolute right-0 top-12 w-56 overflow-hidden rounded-2xl border border-line bg-surface shadow-card animate-scale-in">
          <div className="border-b border-line px-4 py-3">
            <p className="truncate text-sm font-semibold text-ink">{currentUser.name}</p>
            <p className="truncate text-xs text-ink-muted">{currentUser.email}</p>
          </div>
          <div className="p-1.5">
            <MenuItem icon={<UserRound className="h-4 w-4" />} label="View profile" onClick={() => { onNavigate('/profile'); setOpen(false) }} />
            <MenuItem icon={<SettingsIcon className="h-4 w-4" />} label="Settings" onClick={() => { onNavigate('/settings'); setOpen(false) }} />
            <MenuItem icon={<Phone className="h-4 w-4" />} label="Calls" onClick={() => { onNavigate('/calls'); setOpen(false) }} />
          </div>
          <div className="border-t border-line p-1.5">
            <MenuItem
              icon={<LogOut className="h-4 w-4 text-danger" />}
              label={<span className="text-danger">Sign out</span>}
              onClick={() => setOpen(false)}
              hint="Auth arrives with Supabase"
            />
          </div>
        </div>
      ) : null}
    </div>
  )
}

function MenuItem({
  icon,
  label,
  onClick,
  hint,
}: {
  icon: React.ReactNode
  label: React.ReactNode
  onClick: () => void
  hint?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="tm-focus flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-ink-secondary transition-colors hover:bg-ink/[0.05] hover:text-ink"
    >
      <span className="text-ink-muted">{icon}</span>
      <span className="flex-1">{label}</span>
      {hint ? <span className="text-[9px] uppercase tracking-wide text-ink-muted">{hint}</span> : null}
    </button>
  )
}

/** Link used in menus — kept for future expansion. */
export const MenuLink = Link
