import { cn } from '../lib/utils'

/** TalkMora logo mark — a gradient chat bubble with three "language dots". */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden>
      <defs>
        <linearGradient id="tm-logo-gradient" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#6366F1" />
          <stop offset="0.5" stopColor="#8B5CF6" />
          <stop offset="1" stopColor="#22D3EE" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="url(#tm-logo-gradient)" />
      <path
        d="M16 7c-5 0-9 3.6-9 8 0 2.6 1.4 4.9 3.6 6.4L9.5 25l4.2-2.2c.7.1 1.5.2 2.3.2 5 0 9-3.6 9-8s-4-8-9-8Z"
        fill="white"
        fillOpacity="0.95"
      />
      <circle cx="12.6" cy="15" r="1.35" fill="#6366F1" />
      <circle cx="16" cy="15" r="1.35" fill="#8B5CF6" />
      <circle cx="19.4" cy="15" r="1.35" fill="#22D3EE" />
    </svg>
  )
}

/** Logo + wordmark. */
export function BrandLogo({ className, compact }: { className?: string; compact?: boolean }) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <LogoMark className="h-9 w-9" />
      {!compact ? (
        <div className="leading-tight">
          <p className="text-base font-bold tracking-tight text-ink">TalkMora</p>
          <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">
            Speak Freely
          </p>
        </div>
      ) : null}
    </div>
  )
}
