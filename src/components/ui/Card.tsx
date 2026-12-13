import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/utils'

/** Base surface card used across the app. */
export function Card({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('tm-card', className)} {...rest} />
}

interface SectionCardProps extends HTMLAttributes<HTMLDivElement> {
  title: string
  subtitle?: string
  /** Right-aligned header content (link, button…). */
  action?: ReactNode
  /** Removes inner padding when the body is a list. */
  flush?: boolean
}

/** Card with a titled header — the workhorse of the dashboard. */
export function SectionCard({
  title,
  subtitle,
  action,
  flush,
  className,
  children,
  ...rest
}: SectionCardProps) {
  return (
    <Card className={cn('flex flex-col overflow-hidden', className)} {...rest}>
      <div className="flex items-start justify-between gap-4 px-5 pt-5">
        <div>
          <h2 className="text-sm font-semibold tracking-tight text-ink">{title}</h2>
          {subtitle ? <p className="mt-0.5 text-xs text-ink-muted">{subtitle}</p> : null}
        </div>
        {action}
      </div>
      <div className={cn('mt-4', flush ? '' : 'px-5 pb-5', flush && 'pb-2')}>{children}</div>
    </Card>
  )
}
