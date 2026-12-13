import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/utils'

export type IconButtonVariant = 'ghost' | 'outline' | 'primary' | 'subtle' | 'danger'

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Required accessible label. */
  label: string
  icon: ReactNode
  variant?: IconButtonVariant
  size?: 'sm' | 'md'
  active?: boolean
}

const VARIANT_CLASSES: Record<IconButtonVariant, string> = {
  ghost: 'text-ink-muted hover:bg-ink/[0.06] hover:text-ink',
  outline: 'border border-line text-ink-secondary hover:border-primary/50 hover:text-primary hover:bg-primary/5',
  primary: 'bg-primary text-primary-fg hover:bg-primary-strong',
  subtle: 'bg-primary/10 text-primary hover:bg-primary/15',
  danger: 'bg-danger text-white hover:bg-danger/90',
}

export function IconButton({
  label,
  icon,
  variant = 'ghost',
  size = 'md',
  active,
  className,
  type = 'button',
  ...rest
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-xl transition-all duration-200 tm-focus active:scale-95',
        size === 'sm' ? 'h-8 w-8' : 'h-10 w-10',
        VARIANT_CLASSES[variant],
        active && 'bg-primary/15 text-primary',
        className,
      )}
      {...rest}
    >
      {icon}
    </button>
  )
}
