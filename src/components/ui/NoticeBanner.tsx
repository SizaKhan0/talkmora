import type { ReactNode } from 'react'
import { Info, Sparkles, X } from 'lucide-react'
import { cn } from '../../lib/utils'

export type NoticeTone = 'info' | 'demo'

interface NoticeBannerProps {
  tone?: NoticeTone
  title: string
  children?: ReactNode
  onDismiss?: () => void
  className?: string
}

/** Slim persistent notice — used to label demo features on feature pages. */
export function NoticeBanner({ tone = 'info', title, children, onDismiss, className }: NoticeBannerProps) {
  return (
    <div
      className={cn(
        'flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs',
        tone === 'demo'
          ? 'border-warning/30 bg-warning/[0.06] text-ink-secondary'
          : 'border-line bg-raised text-ink-secondary',
        className,
      )}
    >
      <span className="mt-0.5 shrink-0">
        {tone === 'demo' ? (
          <Sparkles className="h-3.5 w-3.5 text-warning" />
        ) : (
          <Info className="h-3.5 w-3.5 text-primary" />
        )}
      </span>
      <div className="flex-1 leading-relaxed">
        <span className="font-semibold text-ink">{title}</span>
        {children ? <span> — {children}</span> : null}
      </div>
      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notice"
          className="tm-focus rounded-md p-0.5 text-ink-muted transition-colors hover:text-ink"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      ) : null}
    </div>
  )
}
