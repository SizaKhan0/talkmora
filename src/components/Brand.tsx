import { cn } from '../lib/utils'

/** TalkMora logo mark — a blue speech bubble with a white globe inside. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden>
      <defs>
        <linearGradient id="tm-logo-gradient" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor="#2FA8E8" />
          <stop offset="1" stopColor="#229ED9" />
        </linearGradient>
      </defs>
      {/* Speech bubble */}
      <path
        d="M20 2C10.06 2 2 9.28 2 18.25c0 5.17 2.85 9.78 7.3 12.68L7.7 37a1 1 0 0 0 1.47 1.08l7.17-4.2c1.17.2 2.38.32 3.66.32 9.94 0 18-7.28 18-16.25S29.94 2 20 2Z"
        fill="url(#tm-logo-gradient)"
      />
      {/* Globe */}
      <circle cx="20" cy="18" r="9" stroke="white" strokeWidth="1.8" fill="none" />
      <ellipse cx="20" cy="18" rx="4.2" ry="9" stroke="white" strokeWidth="1.5" fill="none" />
      <path d="M11.3 14.4h17.4M11.3 21.6h17.4" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

/** Logo + wordmark. */
export function BrandLogo({
  className,
  compact,
  showTagline = true,
}: {
  className?: string
  compact?: boolean
  showTagline?: boolean
}) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <LogoMark className="h-9 w-9" />
      {!compact ? (
        <div className="leading-tight">
          <p className="text-[17px] font-bold tracking-tight text-ink">TalkMora</p>
          {showTagline ? (
            <p className="text-[9px] font-medium uppercase tracking-[0.12em] text-ink-muted">
              Speak Freely. Connect Globally.
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
