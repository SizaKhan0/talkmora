import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, CheckCircle2, Loader2, Mail } from 'lucide-react'
import { useAuth } from '../../lib/auth'
import { isSupabaseConfigured } from '../../lib/supabase'
import { AuthLayout } from '../../components/auth/AuthLayout'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { NoticeBanner } from '../../components/ui/NoticeBanner'

export function ForgotPassword() {
  const { resetPassword } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    setError(null)
    setLoading(true)
    const result = await resetPassword(email.trim())
    setLoading(false)
    if (result) {
      setError(result.message)
      return
    }
    setSent(true)
  }

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="We will email you a secure link to choose a new password."
      footer={
        <>
          Remembered it?{' '}
          <Link to="/login" className="font-medium text-accent-strong hover:underline">
            Back to sign in
          </Link>
        </>
      }
    >
      {!isSupabaseConfigured ? (
        <div className="space-y-4">
          <NoticeBanner tone="demo" title="Supabase is not configured">
            Password recovery needs a configured Supabase project. Add the environment variables to{' '}
            <code>.env.local</code> to enable it.
          </NoticeBanner>
          <Button fullWidth onClick={() => navigate('/login')}>
            Back to sign in
          </Button>
        </div>
      ) : sent ? (
        <div className="rounded-2xl border border-accent/30 bg-accent/[0.07] px-5 py-6 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent/15 text-accent-strong">
            <CheckCircle2 className="h-6 w-6" />
          </span>
          <h3 className="mt-4 text-base font-semibold text-ink">Check your inbox</h3>
          <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
            If an account exists for <strong className="text-ink">{email}</strong>, a reset link is on
            its way. The link opens the secure password page.
          </p>
          <Button className="mt-5" variant="outline" onClick={() => navigate('/login')}>
            Back to sign in
          </Button>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          {error ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-accent-strong/30 bg-accent/10 px-3.5 py-2.5 text-xs text-accent-strong">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {error}
            </div>
          ) : null}

          <Input
            label="Email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            icon={<Mail className="h-4 w-4" />}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />

          <Button type="submit" fullWidth size="lg" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Sending link…
              </>
            ) : (
              'Send reset link'
            )}
          </Button>
        </form>
      )}
    </AuthLayout>
  )
}
