import type { HTMLAttributes } from 'react'
import { Users } from 'lucide-react'
import { AVATAR_PHOTOS } from '../../lib/demo-data'
import { avatarGradient, cn, initials } from '../../lib/utils'

export type AvatarStatus = 'online' | 'away' | 'busy' | 'offline'

interface AvatarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  name: string
  /** Explicit photo URL (otherwise looked up from demo photos, then initials). */
  photo?: string
  /** Group tile style — soft blue circle with a people glyph. */
  group?: boolean
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  status?: AvatarStatus
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'h-7 w-7 text-[10px]',
  sm: 'h-9 w-9 text-xs',
  md: 'h-12 w-12 text-sm',
  lg: 'h-14 w-14 text-base',
  xl: 'h-24 w-24 text-2xl',
}

const ICON_SIZE: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'h-3.5 w-3.5',
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-6 w-6',
  xl: 'h-10 w-10',
}

const STATUS_CLASSES: Record<AvatarStatus, string> = {
  online: 'bg-accent',
  away: 'bg-slate',
  busy: 'bg-primary',
  offline: 'bg-ink-muted/50',
}

/** Message-style avatar: photo → group tile → initials. */
export function Avatar({ name, photo, group, size = 'md', status, className, ...rest }: AvatarProps) {
  const src = photo ?? AVATAR_PHOTOS[name]

  return (
    <div className={cn('relative inline-flex shrink-0', className)} {...rest}>
      <div className={cn('overflow-hidden rounded-full', SIZE_CLASSES[size])}>
        {src ? (
          <img src={src} alt={name} className="h-full w-full object-cover" draggable={false} />
        ) : group ? (
          <div className="flex h-full w-full items-center justify-center rounded-full bg-primary-soft text-primary">
            <Users className={ICON_SIZE[size]} />
          </div>
        ) : (
          <div
            className={cn(
              'flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br font-semibold text-cream',
              avatarGradient(name),
            )}
            aria-hidden
          >
            {initials(name)}
          </div>
        )}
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
