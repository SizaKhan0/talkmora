import type { ReactNode } from 'react'
import { Globe2, Lock, Sparkles } from 'lucide-react'
import { BrandLogo } from '../Brand'
import { Badge } from '../ui/Badge'

interface AuthLayoutProps {
  title: string
  subtitle?: string
  children: ReactNode
  footer?: ReactNode
}

/** Split-screen auth layout: Deep Navy brand panel + porcelain form panel. */
export function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  return (
    <div className="flex min-h-[100dvh] bg-bg">
      {/* Brand panel */}
      <div className="relative hidden w-[44%] flex-col justify-between overflow-hidden bg-navy p-10 text-cream lg:flex">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-bronze/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-cream/[0.07] blur-3xl" />

        <BrandLogo />

        <div className="relative max-w-md">
          <h1 className="text-4xl font-semibold leading-tight tracking-tight">
            Speak Freely.
            <br />
            Connect Globally.
          </h1>
          <p className="mt-4 text-cream/75 leading-relaxed">
            One elegant workspace for multilingual conversations — messaging, translation and calls
            across every border.
          </p>
          <div className="mt-8 space-y-3">
            {[
              { icon: Globe2, text: 'Conversations in 24+ languages' },
              { icon: Lock, text: 'Private by design — your data stays yours' },
              { icon: Sparkles, text: 'A luxury experience on every device' },
            ].map((item) => (
              <div key={item.text} className="flex items-center gap-3 text-cream/85">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-cream/10 text-bronze-light">
                  <item.icon className="h-4 w-4" />
                </span>
                <p className="text-sm">{item.text}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-xs text-cream/50">
          © {new Date().getFullYear()} TalkMora · Premium multilingual communication
        </p>
      </div>

      {/* Form panel */}
      <div className="flex flex-1 flex-col">
        <div className="flex items-center justify-between px-6 pt-6 lg:justify-end">
          <div className="lg:hidden">
            <BrandLogo showTagline={false} />
          </div>
          <Badge tone="demo">
            <Sparkles className="h-3 w-3" /> Secure sign-in
          </Badge>
        </div>

        <div className="flex flex-1 items-center justify-center px-6 py-10">
          <div className="w-full max-w-sm tm-enter">
            <h2 className="text-2xl font-semibold tracking-tight text-ink">{title}</h2>
            {subtitle ? <p className="mt-1.5 text-sm text-ink-secondary">{subtitle}</p> : null}
            <div className="mt-7">{children}</div>
            {footer ? <div className="mt-6 text-center text-xs text-ink-secondary">{footer}</div> : null}
          </div>
        </div>
      </div>
    </div>
  )
}
