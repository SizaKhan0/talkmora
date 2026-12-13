import type { ReactNode } from 'react'
import { UserControls } from './layout/UserControls'

interface PageFrameProps {
  title: string
  description?: string
  actions?: ReactNode
  children: ReactNode
}

/** Shared frame for the simple feature pages: header row + content. */
export function PageFrame({ title, description, actions, children }: PageFrameProps) {
  return (
    <div className="mx-auto max-w-4xl px-4 pb-24 pt-5 md:px-8 md:pb-10 md:pt-7">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-ink">{title}</h1>
          {description ? <p className="mt-1 max-w-xl text-sm text-ink-secondary">{description}</p> : null}
        </div>
        <div className="flex items-center gap-2">
          {actions}
          <UserControls className="hidden md:flex" />
        </div>
      </div>
      <div className="tm-enter">{children}</div>
    </div>
  )
}
