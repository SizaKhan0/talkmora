import { useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { AlertCircle, CheckCircle2, Loader2, Mail, Lock } from 'lucide-react'
import { useAuth } from '../../lib/auth'
import { isSupabaseConfigured } from '../../lib/supabase'
import { AuthLayout } from '../../components/auth/AuthLayout'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { NoticeBanner } from '../../components/ui/NoticeBanner'

export function Login() {
  const { signIn, mode, session } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const redirectTo = (location.state as { from?: string } | null)?.from ?? '/'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(
    searchParams.get('verified') === '1' ? 'Your email is verified. You can now sign in.' : null,
  )
  const [loading, setLoading] = useState(false)

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    setError(null)
    setNotice(null)
    setLoading(true)
    const result = await signIn(email.trim(), password)
    setLoading(false)
    if (result) {
      setError(result.message)
      return
    }
    navigate(redirectTo, { replace: true })
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to continue to your TalkMora workspace."
      footer={
        <>
          New to TalkMora?{' '}
          <Link to="/register" className="font-medium text-accent-strong hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      {isSupabaseConfigured && session && searchParams.get('verified') === '1' ? (
        <div className="rounded-2xl border border-accent/30 bg-accent/[0.07] px-5 py-6 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent/15 text-accent-strong">
            <CheckCircle2 className="h-6 w-6" />
          </span>
          <h3 className="mt-4 text-base font-semibold text-ink">Your email is verified</h3>
          <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
            Welcome to TalkMora — your account is ready. You are signed in.
          </p>
          <Button className="mt-5" fullWidth size="lg" onClick={() => navigate('/', { replace: true })}>
            Continue to TalkMora
          </Button>
        </div>
      ) : !isSupabaseConfigured ? (
        <div className="space-y-4">
          <NoticeBanner tone="demo" title="Supabase is not configured">
            Authentication is unavailable because no Supabase environment variables are set. Sign-in
            does not pretend to work — configure <code>VITE_SUPABASE_URL</code> and{' '}
            <code>VITE_SUPABASE_ANON_KEY</code> in <code>.env.local</code> to enable it.
          </NoticeBanner>
          <Button fullWidth onClick={() => navigate('/')}>
            Continue in demo mode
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
          {notice ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-line bg-raised px-3.5 py-2.5 text-xs text-ink-secondary">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-strong" />
              {notice}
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
          <Input
            label="Password"
            type="password"
            required
            autoComplete="current-password"
            placeholder="••••••••"
            icon={<Lock className="h-4 w-4" />}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />

          <div className="flex justify-end">
            <Link to="/forgot-password" className="text-xs font-medium text-accent-strong hover:underline">
              Forgot password?
            </Link>
          </div>

          <Button type="submit" fullWidth size="lg" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Signing in…
              </>
            ) : (
              'Sign in'
            )}
          </Button>

          {mode === 'demo' ? (
            <Button variant="ghost" fullWidth onClick={() => navigate('/')}>
              Skip — explore the demo
            </Button>
          ) : null}
        </form>
      )}
    </AuthLayout>
  )
}
