import type { InputHTMLAttributes, TextareaHTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/utils'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  hint?: string
  icon?: ReactNode
}

export function Input({ label, hint, icon, className, id, ...rest }: InputProps) {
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
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted">
            {icon}
          </span>
        ) : null}
        <input
          id={inputId}
          className={cn(
            'h-10 w-full rounded-xl border border-line bg-surface text-sm text-ink placeholder:text-ink-muted',
            'transition-colors duration-200 tm-focus hover:border-ink-muted/60 focus:border-primary/60',
            icon ? 'pl-10 pr-3' : 'px-3',
            className,
          )}
          {...rest}
        />
      </div>
      {hint ? <p className="text-[11px] text-ink-muted">{hint}</p> : null}
    </div>
  )
}

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  hint?: string
}

export function Textarea({ label, hint, className, id, ...rest }: TextareaProps) {
  const inputId = id ?? (label ? `textarea-${label.replace(/\s+/g, '-').toLowerCase()}` : undefined)
  return (
    <div className="flex flex-col gap-1.5">
      {label ? (
        <label htmlFor={inputId} className="text-xs font-medium text-ink-secondary">
          {label}
        </label>
      ) : null}
      <textarea
        id={inputId}
        className={cn(
          'w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-ink-muted',
          'transition-colors duration-200 tm-focus hover:border-ink-muted/60 focus:border-primary/60 resize-none',
          className,
        )}
        {...rest}
      />
      {hint ? <p className="text-[11px] text-ink-muted">{hint}</p> : null}
    </div>
  )
}
