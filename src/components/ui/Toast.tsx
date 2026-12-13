import { useEffect, useState } from 'react'
import { Info, X } from 'lucide-react'

interface Toast {
  id: number
  title: string
  body: string
}

type Listener = (toast: Toast) => void

let listeners: Listener[] = []
let nextId = 1

/**
 * Global demo-notice toast. Used whenever a control is only a preview
 * (calls, sign-out, uploads…): instead of pretending it works, we explain
 * what is missing.
 */
export function showToast(title: string, body: string) {
  const toast: Toast = { id: nextId++, title, body }
  listeners.forEach((listener) => listener(toast))
}

/** Renders the toast stack — mount once near the app root. */
export function ToastHost() {
  const [toasts, setToasts] = useState<Toast[]>([])

  useEffect(() => {
    const listener: Listener = (toast) => {
      setToasts((list) => [...list, toast])
      window.setTimeout(() => {
        setToasts((list) => list.filter((item) => item.id !== toast.id))
      }, 5200)
    }
    listeners.push(listener)
    return () => {
      listeners = listeners.filter((item) => item !== listener)
    }
  }, [])

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-4 z-[70] flex flex-col items-center gap-2 px-4"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border border-line bg-surface p-4 shadow-pop animate-scale-in"
        >
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
            <Info className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-ink">{toast.title}</p>
            <p className="mt-0.5 text-xs leading-relaxed text-ink-secondary">{toast.body}</p>
          </div>
          <button
            type="button"
            aria-label="Dismiss"
            onClick={() => setToasts((list) => list.filter((item) => item.id !== toast.id))}
            className="tm-focus rounded-full p-1 text-ink-muted transition-colors hover:text-ink"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  )
}
