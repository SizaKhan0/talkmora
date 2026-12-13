import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, CheckCircle2, Loader2, Lock, Mail, UserRound } from 'lucide-react'
import { useAuth } from '../../lib/auth'
import { isSupabaseConfigured } from '../../lib/supabase'
import { AuthLayout } from '../../components/auth/AuthLayout'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { NoticeBanner } from '../../components/ui/NoticeBanner'

export function Register() {
  const { signUp } = useAuth()
  const navigate = useNavigate()

  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [needsVerification, setNeedsVerification] = useState(false)
  const [loading, setLoading] = useState(false)

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    setError(null)
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
      setError('Password must include at least one lowercase letter, one uppercase letter, and one number.')
      return
    }
    setLoading(true)
    const result = await signUp(email.trim(), password, displayName.trim())
    setLoading(false)
    if ('message' in result) {
      setError(result.message)
      return
    }
    if (result.needsVerification) {
      setNeedsVerification(true)
      return
    }
    navigate('/', { replace: true })
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join TalkMora — Speak Freely. Connect Globally."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-accent-strong hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      {!isSupabaseConfigured ? (
        <div className="space-y-4">
          <NoticeBanner tone="demo" title="Supabase is not configured">
            Registration is unavailable because no Supabase environment variables are set. Nothing is
            pretended — add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to{' '}
            <code>.env.local</code> to enable real accounts.
          </NoticeBanner>
          <Button fullWidth onClick={() => navigate('/')}>
            Continue in demo mode
          </Button>
        </div>
      ) : needsVerification ? (
        <div className="space-y-4">
          <div className="rounded-2xl border border-accent/30 bg-accent/[0.07] px-5 py-6 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent/15 text-accent-strong">
              <CheckCircle2 className="h-6 w-6" />
            </span>
            <h3 className="mt-4 text-base font-semibold text-ink">Confirm your email</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              We sent a verification link to <strong className="text-ink">{email}</strong>. Open it to
              activate your account, then sign in.
            </p>
          </div>
          <Button fullWidth variant="outline" onClick={() => navigate('/login')}>
            Go to sign in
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
            label="Display name"
            required
            autoComplete="name"
            placeholder="Your name"
            icon={<UserRound className="h-4 w-4" />}
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
          />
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
          <Input
            label="Password"
            type="password"
            required
            autoComplete="new-password"
            placeholder="At least 6 characters"
            hint="Use 6+ characters, including lowercase, uppercase, and a number."
            icon={<Lock className="h-4 w-4" />}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />

          <Button type="submit" fullWidth size="lg" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Creating account…
              </>
            ) : (
              'Create account'
            )}
          </Button>

          <p className="text-[11px] leading-relaxed text-ink-muted">
            By creating an account you agree to keep your conversations respectful. Your data is
            protected by Row Level Security — only you can access your private settings.
          </p>
        </form>
      )}
    </AuthLayout>
  )
}
