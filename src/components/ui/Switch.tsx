import { cn } from '../../lib/utils'

interface SwitchProps {
  checked: boolean
  onChange: (checked: boolean) => void
  label?: string
  description?: string
  disabled?: boolean
  id?: string
}

/** Accessible toggle switch (role="switch"). */
export function Switch({ checked, onChange, label, description, disabled, id }: SwitchProps) {
  const switchEl = (
    <button
      type="button"
      role="switch"
      id={id}
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 tm-focus',
        'ring-offset-2 ring-offset-surface focus-visible:ring-2 focus-visible:ring-primary/60',
        checked ? 'bg-primary' : 'bg-ink-muted/40',
        disabled && 'cursor-not-allowed opacity-50',
      )}
    >
      <span
        className={cn(
          'inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform duration-200',
          checked ? 'translate-x-[22px]' : 'translate-x-0.5',
        )}
      />
    </button>
  )

  if (!label && !description) return switchEl

  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        {label ? (
          <p className="text-sm font-medium text-ink" id={id ? `${id}-label` : undefined}>
            {label}
          </p>
        ) : null}
        {description ? <p className="mt-0.5 text-xs text-ink-muted">{description}</p> : null}
      </div>
      {switchEl}
    </div>
  )
}
