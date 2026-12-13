import type { HTMLAttributes } from 'react'
import { avatarGradient, cn, initials } from '../../lib/utils'

export type AvatarStatus = 'online' | 'away' | 'busy' | 'offline'

interface AvatarProps extends HTMLAttributes<HTMLDivElement> {
  name: string
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  status?: AvatarStatus
  /** Optional ring highlight (selected states). */
  ring?: boolean
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'h-7 w-7 text-[10px]',
  sm: 'h-9 w-9 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-14 w-14 text-base',
  xl: 'h-24 w-24 text-2xl',
}

const STATUS_CLASSES: Record<AvatarStatus, string> = {
  online: 'bg-success',
  away: 'bg-warning',
  busy: 'bg-danger',
  offline: 'bg-ink-muted',
}

/**
 * Initials avatar with a deterministic gradient — no external images needed,
 * so the demo build stays fully self-contained.
 */
export function Avatar({ name, size = 'md', status, ring, className, ...rest }: AvatarProps) {
  return (
    <div className={cn('relative inline-flex shrink-0', className)} {...rest}>
      <div
        className={cn(
          'flex items-center justify-center rounded-full bg-gradient-to-br font-semibold text-white',
          avatarGradient(name),
          SIZE_CLASSES[size],
          ring && 'ring-2 ring-primary ring-offset-2 ring-offset-surface',
        )}
        aria-hidden
      >
        {initials(name)}
      </div>
      {status ? (
        <span
          className={cn(
            'absolute -bottom-0.5 -right-0.5 rounded-full border-2 border-surface',
            STATUS_CLASSES[status],
            size === 'xs' ? 'h-2 w-2' : 'h-3 w-3',
          )}
          title={status}
        />
      ) : null}
    </div>
  )
}
