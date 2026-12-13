import type { ReactNode } from 'react'
import { Info, AlertTriangle, CheckCircle2, Sparkles, X } from 'lucide-react'
import { cn } from '../../lib/utils'

export type NoticeTone = 'info' | 'demo' | 'warning' | 'success'

interface NoticeBannerProps {
  tone?: NoticeTone
  title: string
  children?: ReactNode
  onDismiss?: () => void
  className?: string
}

const TONE_STYLES: Record<NoticeTone, { wrap: string; icon: ReactNode }> = {
  info: {
    wrap: 'border-primary/25 bg-primary/[0.07] text-ink-secondary',
    icon: <Info className="h-4 w-4 shrink-0 text-primary" />,
  },
  demo: {
    wrap: 'border-warning/30 bg-warning/[0.08] text-ink-secondary',
    icon: <Sparkles className="h-4 w-4 shrink-0 text-warning" />,
  },
  warning: {
    wrap: 'border-warning/30 bg-warning/[0.08] text-ink-secondary',
    icon: <AlertTriangle className="h-4 w-4 shrink-0 text-warning" />,
  },
  success: {
    wrap: 'border-success/30 bg-success/[0.08] text-ink-secondary',
    icon: <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />,
  },
}

/**
 * Honest status banner — used to label demo features and explain what is
 * (and is not) connected yet.
 */
export function NoticeBanner({ tone = 'info', title, children, onDismiss, className }: NoticeBannerProps) {
  const style = TONE_STYLES[tone]
  return (
    <div className={cn('flex gap-3 rounded-xl border px-4 py-3 text-sm', style.wrap, className)}>
      <div className="mt-0.5">{style.icon}</div>
      <div className="flex-1">
        <p className="font-medium text-ink">{title}</p>
        {children ? <div className="mt-0.5 text-xs leading-relaxed">{children}</div> : null}
      </div>
      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notice"
          className="tm-focus rounded-md p-0.5 text-ink-muted transition-colors hover:text-ink"
        >
          <X className="h-4 w-4" />
        </button>
      ) : null}
    </div>
  )
}
