import type { InputHTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/utils'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  hint?: string
  icon?: ReactNode
  error?: string | null
}

export function Input({ label, hint, icon, error, className, id, ...rest }: InputProps) {
  const inputId = id ?? (label ? `input-${label.replace(/\s+/g, '-').toLowerCase()}` : undefined)
  return (
    <div className="flex flex-col gap-1.5">
      {label ? (
        <label htmlFor={inputId} className="text-xs font-medium text-ink-secondary">
          {label}
        </label>
      ) : null}
      <div className="relative">
        {icon ? (
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted">
            {icon}
          </span>
        ) : null}
        <input
          id={inputId}
          aria-invalid={Boolean(error)}
          className={cn(
            'h-11 w-full rounded-xl border bg-raised px-3.5 text-sm text-ink placeholder:text-ink-muted transition-colors duration-150 tm-focus',
            icon ? 'pl-10' : '',
            error
              ? 'border-accent-strong/60 focus:border-accent-strong'
              : 'border-transparent focus:border-accent/50',
            'focus:bg-surface',
            className,
          )}
          {...rest}
        />
      </div>
      {error ? <p className="text-[11px] text-accent-strong">{error}</p> : null}
      {!error && hint ? <p className="text-[11px] text-ink-muted">{hint}</p> : null}
    </div>
  )
}
