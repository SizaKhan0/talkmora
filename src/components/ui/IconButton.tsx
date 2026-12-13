import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/utils'

export type IconButtonVariant = 'ghost' | 'outline' | 'primary' | 'danger'

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Required accessible label. */
  label: string
  icon: ReactNode
  variant?: IconButtonVariant
  size?: 'sm' | 'md' | 'lg'
  active?: boolean
}

const VARIANT_CLASSES: Record<IconButtonVariant, string> = {
  ghost: 'text-ink-secondary hover:bg-ink/[0.06] hover:text-ink',
  outline: 'border border-line text-ink-secondary hover:border-accent/60 hover:text-accent-strong',
  primary: 'bg-accent text-navy hover:bg-accent/90',
  danger: 'text-accent-strong hover:bg-accent/10',
}

const SIZE_CLASSES = {
  sm: 'h-8 w-8 rounded-lg',
  md: 'h-10 w-10 rounded-full',
  lg: 'h-12 w-12 rounded-full',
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
        'inline-flex shrink-0 items-center justify-center transition-all duration-150 tm-focus active:scale-95',
        SIZE_CLASSES[size],
        VARIANT_CLASSES[variant],
        active && 'bg-primary-soft text-primary',
        className,
      )}
      {...rest}
    >
      {icon}
    </button>
  )
}
