import { cn } from '../lib/utils'

/** TalkMora logo mark — a Deep Navy speech bubble with a champagne globe and bronze accent. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden>
      <defs>
        <linearGradient id="tm-logo-gradient" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor="#1B3250" />
          <stop offset="1" stopColor="#152840" />
        </linearGradient>
      </defs>
      {/* Speech bubble */}
      <path
        d="M20 2C10.06 2 2 9.28 2 18.25c0 5.17 2.85 9.78 7.3 12.68L7.7 37a1 1 0 0 0 1.47 1.08l7.17-4.2c1.17.2 2.38.32 3.66.32 9.94 0 18-7.28 18-16.25S29.94 2 20 2Z"
        fill="url(#tm-logo-gradient)"
      />
      {/* Champagne globe */}
      <circle cx="20" cy="18" r="9" stroke="#F0D5AF" strokeWidth="1.8" fill="none" />
      <ellipse cx="20" cy="18" rx="4.2" ry="9" stroke="#F0D5AF" strokeWidth="1.5" fill="none" />
      <path d="M11.3 14.4h17.4M11.3 21.6h17.4" stroke="#F0D5AF" strokeWidth="1.5" strokeLinecap="round" />
      {/* Bronze accent */}
      <circle cx="29.5" cy="30.5" r="3" fill="#B67A42" />
    </svg>
  )
}

/**
 * Logo + wordmark. Text uses the current color so the brand works on both the
 * navy sidebar (cream text) and light surfaces (navy text).
 */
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
          <p className="text-[17px] font-bold tracking-tight text-current">TalkMora</p>
          {showTagline ? (
            <p className="text-[9px] font-medium uppercase tracking-[0.12em] text-current opacity-60">
              Speak Freely. Connect Globally.
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
