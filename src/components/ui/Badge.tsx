import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

export type BadgeTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'demo'

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone
  dot?: boolean
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'bg-ink/[0.06] text-ink-secondary',
  primary: 'bg-primary-soft text-primary',
  success: 'bg-accent/12 text-accent-strong',
  warning: 'bg-primary-soft text-primary',
  danger: 'border border-accent-strong/35 text-accent-strong',
  demo: 'bg-accent/12 text-accent-strong ring-1 ring-accent/25',
}

export function Badge({ tone = 'neutral', dot, className, children, ...rest }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold leading-4',
        TONE_CLASSES[tone],
        className,
      )}
      {...rest}
    >
      {dot ? <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden /> : null}
      {children}
    </span>
  )
}
