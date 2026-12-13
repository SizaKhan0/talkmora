import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle, CheckCircle2, Loader2, Lock } from 'lucide-react'
import { useAuth } from '../../lib/auth'
import { isSupabaseConfigured } from '../../lib/supabase'
import { AuthLayout } from '../../components/auth/AuthLayout'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { NoticeBanner } from '../../components/ui/NoticeBanner'

/**
 * Secure password page — reached from email links (password recovery or
 * email verification redirects). Also used while signed in to set a new
 * password.
 */
export function ResetPassword() {
  const { updatePassword, session } = useAuth()
  const navigate = useNavigate()

  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const [loading, setLoading] = useState(false)

  const hasRecoverySession = Boolean(session)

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
    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }
    setLoading(true)
    const result = await updatePassword(password)
    setLoading(false)
    if (result) {
      setError(result.message)
      return
    }
    setDone(true)
  }

  return (
    <AuthLayout
      title={hasRecoverySession ? 'Choose a new password' : 'Password reset'}
      subtitle={
        hasRecoverySession
          ? 'Set a strong new password for your TalkMora account.'
          : 'Open the secure link from your email to set a new password.'
      }
    >
      {!isSupabaseConfigured ? (
        <div className="space-y-4">
          <NoticeBanner tone="demo" title="Supabase is not configured">
            Password reset needs a configured Supabase project.
          </NoticeBanner>
          <Button fullWidth onClick={() => navigate('/')}>
            Return home
          </Button>
        </div>
      ) : done ? (
        <div className="space-y-4">
          <div className="rounded-2xl border border-accent/30 bg-accent/[0.07] px-5 py-6 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent/15 text-accent-strong">
              <CheckCircle2 className="h-6 w-6" />
            </span>
            <h3 className="mt-4 text-base font-semibold text-ink">Password updated</h3>
            <p className="mt-2 text-sm text-ink-secondary">
              Your new password is active. Use it the next time you sign in.
            </p>
          </div>
          <Button fullWidth onClick={() => navigate('/')}>
            Continue to TalkMora
          </Button>
        </div>
      ) : hasRecoverySession ? (
        <form onSubmit={onSubmit} className="space-y-4">
          {error ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-accent-strong/30 bg-accent/10 px-3.5 py-2.5 text-xs text-accent-strong">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {error}
            </div>
          ) : null}

          <Input
            label="New password"
            type="password"
            required
            autoComplete="new-password"
            placeholder="At least 6 characters"
            hint="Include lowercase, uppercase, and a number."
            icon={<Lock className="h-4 w-4" />}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <Input
            label="Confirm new password"
            type="password"
            required
            autoComplete="new-password"
            placeholder="Repeat your new password"
            icon={<Lock className="h-4 w-4" />}
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
          />

          <Button type="submit" fullWidth size="lg" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Updating…
              </>
            ) : (
              'Update password'
            )}
          </Button>
        </form>
      ) : (
        <div className="space-y-4">
          <NoticeBanner tone="info" title="No active reset session">
            For security, a new password can only be set from the link in your reset email. Request a
            fresh link and open it on this device.
          </NoticeBanner>
          <Button fullWidth onClick={() => navigate('/forgot-password')}>
            Request a reset link
          </Button>
        </div>
      )}
    </AuthLayout>
  )
}
