import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2, Mail, Phone, ShieldCheck } from 'lucide-react'
import { useAuth } from '../../lib/auth'
import { isSupabaseConfigured } from '../../lib/supabase'
import { AuthLayout } from './AuthLayout'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { NoticeBanner } from '../ui/NoticeBanner'

type Method = 'phone' | 'email'

interface AuthMethodsProps {
  mode: 'register' | 'login'
}

export function AuthMethods({ mode }: AuthMethodsProps) {
  const { sendEmailOtp, sendPhoneOtp, verifyEmailOtp, verifyPhoneOtp, signInWithGoogle } = useAuth()
  const navigate = useNavigate()
  const [method, setMethod] = useState<Method>('phone')
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('+880')
  const [otp, setOtp] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const isRegister = mode === 'register'
  const destination = method === 'email' ? email.trim() : phone.trim()

  async function requestOtp(event: React.FormEvent) {
    event.preventDefault()
    setError(null)
    setLoading(true)
    const result = method === 'email'
      ? await sendEmailOtp(email, displayName)
      : await sendPhoneOtp(phone, displayName)
    setLoading(false)
    if (result) {
      setError(result.message)
      return
    }
    setOtpSent(true)
  }

  async function resendOtp() {
    setError(null)
    setLoading(true)
    const result = method === 'email'
      ? await sendEmailOtp(email, displayName)
      : await sendPhoneOtp(phone, displayName)
    setLoading(false)
    if (result) setError(result.message)
    else setOtp('')
  }

  async function confirmOtp(event: React.FormEvent) {
    event.preventDefault()
    if (!/^\d{6}$/.test(otp.trim())) {
      setError('Enter the 6-digit code we sent you.')
      return
    }
    setError(null)
    setLoading(true)
    const result = method === 'email'
      ? await verifyEmailOtp(email, otp)
      : await verifyPhoneOtp(phone, otp)
    setLoading(false)
    if (result) {
      setError(result.message)
      return
    }
    navigate('/', { replace: true })
  }

  async function continueWithGoogle() {
    setError(null)
    setLoading(true)
    const result = await signInWithGoogle()
    setLoading(false)
    if (result) setError(result.message)
  }

  return (
    <AuthLayout
      title={isRegister ? 'Create your TalkMora account' : 'Welcome back'}
      subtitle="One account. Conversations without borders."
      footer={
        isRegister ? (
          <>Already have an account? <Link to="/login" className="font-medium text-accent-strong hover:underline">Sign in</Link></>
        ) : (
          <>New to TalkMora? <Link to="/register" className="font-medium text-accent-strong hover:underline">Create an account</Link></>
        )
      }
    >
      {!isSupabaseConfigured ? (
        <NoticeBanner tone="demo" title="Authentication is not configured">
          Real sign-in needs the TalkMora Supabase project connection. No demo account will be created.
        </NoticeBanner>
      ) : (
        <div className="space-y-4">
          {error ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-accent-strong/30 bg-accent/10 px-3.5 py-2.5 text-xs text-accent-strong">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {error}
            </div>
          ) : null}

          {!otpSent ? (
            <>
              {isRegister ? (
                <Input
                  label="Your name"
                  autoComplete="name"
                  placeholder="How should we call you?"
                  value={displayName}
                  onChange={(event) => setDisplayName(event.target.value)}
                />
              ) : null}

              <Button fullWidth variant="outline" size="lg" disabled={loading} onClick={continueWithGoogle}>
                <span className="text-base font-semibold">G</span>
                Continue with Google
              </Button>

              <div className="relative py-1">
                <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-line" /></div>
                <div className="relative flex justify-center"><span className="bg-bg px-3 text-[11px] uppercase tracking-[0.16em] text-ink-muted">or continue with</span></div>
              </div>

              <div className="grid grid-cols-2 gap-2 rounded-xl bg-raised p-1">
                <button type="button" onClick={() => { setMethod('phone'); setError(null) }} className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition ${method === 'phone' ? 'bg-bg text-ink shadow-sm' : 'text-ink-muted hover:text-ink'}`}>
                  <Phone className="h-4 w-4" /> Number
                </button>
                <button type="button" onClick={() => { setMethod('email'); setError(null) }} className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition ${method === 'email' ? 'bg-bg text-ink shadow-sm' : 'text-ink-muted hover:text-ink'}`}>
                  <Mail className="h-4 w-4" /> Email
                </button>
              </div>

              <form onSubmit={requestOtp} className="space-y-4">
                {method === 'phone' ? (
                  <Input
                    label="Phone number"
                    type="tel"
                    required
                    autoComplete="tel"
                    placeholder="+8801XXXXXXXXX"
                    hint="Include your country code. We will text you a one-time code."
                    icon={<Phone className="h-4 w-4" />}
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                  />
                ) : (
                  <Input
                    label="Email address"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@example.com"
                    hint="We will send a 6-digit sign-in code to your inbox."
                    icon={<Mail className="h-4 w-4" />}
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                )}
                <Button type="submit" fullWidth size="lg" disabled={loading}>
                  {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending code…</> : 'Continue'}
                </Button>
              </form>

              <p className="flex items-center justify-center gap-2 text-[11px] leading-relaxed text-ink-muted">
                <ShieldCheck className="h-3.5 w-3.5" /> Secure one-time verification. No password needed.
              </p>
            </>
          ) : (
            <form onSubmit={confirmOtp} className="space-y-4">
              <button type="button" onClick={() => { setOtpSent(false); setOtp(''); setError(null) }} className="inline-flex items-center gap-1.5 text-xs font-medium text-accent-strong hover:underline">
                <ArrowLeft className="h-3.5 w-3.5" /> Change {method === 'email' ? 'email' : 'number'}
              </button>
              <div className="rounded-2xl border border-accent/30 bg-accent/[0.07] px-4 py-5 text-center">
                <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-accent/15 text-accent-strong">
                  <CheckCircle2 className="h-5 w-5" />
                </span>
                <h3 className="mt-3 text-base font-semibold text-ink">Enter your 6-digit code</h3>
                <p className="mt-1 text-xs text-ink-secondary">We sent a one-time code to <strong className="text-ink">{destination}</strong></p>
              </div>
              <Input
                label="One-time password"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                required
                placeholder="000000"
                value={otp}
                onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))}
              />
              <Button type="submit" fullWidth size="lg" disabled={loading}>
                {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Verifying…</> : 'Verify & continue'}
              </Button>
              <Button type="button" fullWidth variant="ghost" disabled={loading} onClick={() => { void resendOtp() }}>
                Resend code
              </Button>
            </form>
          )}
        </div>
      )}
    </AuthLayout>
  )
}
