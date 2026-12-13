import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { isSupabaseConfigured, supabase, type ProfileRow } from './supabase'
import { ensureProfile } from './db'

/** Public profile shape used by the UI. */
export interface AppProfile {
  id: string
  username: string | null
  displayName: string
  photoUrl: string | null
  bio: string | null
  country: string | null
  preferredLanguage: string
  onlineStatus: string
  lastSeenAt: string | null
  createdAt: string
}

export interface AuthError {
  message: string
}

interface SignUpResult {
  /** True when the user must confirm their email before signing in. */
  needsVerification: boolean
}

export interface ProfilePatch {
  displayName?: string
  username?: string
  photoUrl?: string | null
  bio?: string | null
  country?: string | null
  preferredLanguage?: string
}

interface AuthContextValue {
  /** 'live' when Supabase is configured, otherwise 'demo' (no auth available). */
  mode: 'live' | 'demo'
  /** True once the initial session lookup has finished. */
  initialized: boolean
  session: Session | null
  user: User | null
  profile: AppProfile | null
  profileLoading: boolean
  signUp: (email: string, password: string, displayName: string) => Promise<AuthError | SignUpResult>
  signIn: (email: string, password: string) => Promise<AuthError | null>
  sendEmailOtp: (email: string, displayName?: string) => Promise<AuthError | null>
  sendPhoneOtp: (phone: string, displayName?: string) => Promise<AuthError | null>
  verifyEmailOtp: (email: string, token: string) => Promise<AuthError | null>
  verifyPhoneOtp: (phone: string, token: string) => Promise<AuthError | null>
  signInWithGoogle: () => Promise<AuthError | null>
  signOut: () => Promise<void>
  resetPassword: (email: string) => Promise<AuthError | null>
  updatePassword: (newPassword: string) => Promise<AuthError | null>
  updateProfile: (patch: ProfilePatch) => Promise<AuthError | null>
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

/**
 * Canonical public origin for email links (verification / recovery).
 * Email clients cannot reach the private sandbox preview (it needs a traffic
 * token header), so links must target the stable public deployment.
 */
function publicAppOrigin(): string {
  const configured = (import.meta.env.VITE_PUBLIC_APP_URL as string | undefined)?.trim()
  if (configured) return configured.replace(/\/$/, '')
  return window.location.origin
}

function toAppProfile(row: ProfileRow): AppProfile {
  return {
    id: row.id,
    username: row.username,
    displayName: row.display_name ?? '',
    photoUrl: row.photo_url,
    bio: row.bio,
    country: row.country,
    preferredLanguage: row.preferred_language ?? 'en',
    onlineStatus: row.online_status ?? 'offline',
    lastSeenAt: row.last_seen_at,
    createdAt: row.created_at,
  }
}

function friendlyError(error: { message?: string } | null): string {
  const message = error?.message ?? 'Something went wrong. Please try again.'
  // Map common Supabase auth messages to human copy.
  if (/invalid login credentials/i.test(message)) return 'Incorrect email or password.'
  if (/already registered/i.test(message)) return 'An account with this email already exists.'
  if (/password should be at least/i.test(message)) return 'Password must be at least 6 characters.'
  if (/password should contain at least one character of each/i.test(message)) {
    return 'Password must include at least one lowercase letter, one uppercase letter, and one number.'
  }
  if (/email not confirmed/i.test(message)) return 'Please confirm your email first — check your inbox.'
  // Never expose raw provider throttling text in the product UI. Supabase still
  // enforces its abuse-prevention limits; this copy stays calm and avoids
  // encouraging repeated requests that would extend the cooldown.
  if (/rate.?limit|too many requests|over_email_send_rate_limit|email rate limit exceeded/i.test(message)) {
    return 'We could not complete this request right now. If you already requested an email, please check your inbox before trying again.'
  }
  if (/duplicate key value/i.test(message)) return 'That username is already taken.'
  return message
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [initialized, setInitialized] = useState(!isSupabaseConfigured)
  const [profile, setProfile] = useState<AppProfile | null>(null)
  const [profileLoading, setProfileLoading] = useState(false)

  const loadProfile = useCallback(async (userId: string, fallbackName?: string) => {
    if (!supabase) return
    setProfileLoading(true)
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle()
      if (error) {
        // RLS or connectivity problems must never fake a profile.
        setProfile(null)
        return
      }
      if (data) {
        setProfile(toAppProfile(data as ProfileRow))
        return
      }
      // No profile row yet (e.g. signup before triggers existed) — create one.
      await ensureProfile(userId, fallbackName ?? 'Member')
      const { data: created } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle()
      setProfile(created ? toAppProfile(created as ProfileRow) : null)
    } catch {
      // Network failures must never fake a profile.
      setProfile(null)
    } finally {
      setProfileLoading(false)
    }
  }, [])

  // Initial session + auth state listener (persistent sessions).
  useEffect(() => {
    if (!supabase) return undefined

    let cancelled = false

    supabase.auth.getSession().then(({ data }) => {
      if (cancelled) return
      setSession(data.session ?? null)
      setInitialized(true)
      const user = data.session?.user
      if (user) {
        void loadProfile(
          user.id,
          (user.user_metadata?.display_name as string | undefined) ?? (user.user_metadata?.full_name as string | undefined) ?? (user.user_metadata?.name as string | undefined) ?? user.email?.split('@')[0] ?? user.phone,
        )
      }
    }).catch(() => {
      if (cancelled) return
      setSession(null)
      setInitialized(true)
    })

    const { data: subscription } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession ?? null)
      setInitialized(true)
      const nextUser = nextSession?.user
      if (nextUser) {
        void loadProfile(
          nextUser.id,
          (nextUser.user_metadata?.display_name as string | undefined) ?? (nextUser.user_metadata?.full_name as string | undefined) ?? (nextUser.user_metadata?.name as string | undefined) ?? nextUser.email?.split('@')[0] ?? nextUser.phone,
        )
      } else {
        setProfile(null)
      }
      // Keep lint happy about unused event name while staying informative.
      void event
    })

    return () => {
      cancelled = true
      subscription.subscription.unsubscribe()
    }
  }, [loadProfile])

  const signUp = useCallback<AuthContextValue['signUp']>(
    async (email, password, displayName) => {
      if (!supabase) return { message: 'Supabase is not configured.' }
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { display_name: displayName },
          emailRedirectTo: `${publicAppOrigin()}/login?verified=1`,
        },
      })
      if (error) return { message: friendlyError(error) }
      // With email confirmation on, no session is returned yet.
      return { needsVerification: !data.session }
    },
    [],
  )

  const signIn = useCallback<AuthContextValue['signIn']>(async (email, password) => {
    if (!supabase) return { message: 'Supabase is not configured.' }
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return error ? { message: friendlyError(error) } : null
  }, [])

  const sendEmailOtp = useCallback<AuthContextValue['sendEmailOtp']>(async (email, displayName) => {
    if (!supabase) return { message: 'Supabase is not configured.' }
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim().toLowerCase(),
      options: {
        shouldCreateUser: true,
        data: displayName?.trim() ? { display_name: displayName.trim() } : undefined,
      },
    })
    return error ? { message: friendlyError(error) } : null
  }, [])

  const sendPhoneOtp = useCallback<AuthContextValue['sendPhoneOtp']>(async (phone, displayName) => {
    if (!supabase) return { message: 'Supabase is not configured.' }
    const normalizedPhone = phone.replace(/[\\s()-]/g, '')
    if (!/^\\+[1-9]\\d{7,14}$/.test(normalizedPhone)) {
      return { message: 'Enter your phone number with country code, for example +8801XXXXXXXXX.' }
    }
    const { error } = await supabase.auth.signInWithOtp({
      phone: normalizedPhone,
      options: {
        shouldCreateUser: true,
        data: displayName?.trim() ? { display_name: displayName.trim() } : undefined,
      },
    })
    return error ? { message: friendlyError(error) } : null
  }, [])

  const verifyEmailOtp = useCallback<AuthContextValue['verifyEmailOtp']>(async (email, token) => {
    if (!supabase) return { message: 'Supabase is not configured.' }
    const { error } = await supabase.auth.verifyOtp({
      email: email.trim().toLowerCase(),
      token: token.trim(),
      type: 'email',
    })
    return error ? { message: friendlyError(error) } : null
  }, [])

  const verifyPhoneOtp = useCallback<AuthContextValue['verifyPhoneOtp']>(async (phone, token) => {
    if (!supabase) return { message: 'Supabase is not configured.' }
    const normalizedPhone = phone.replace(/[\\s()-]/g, '')
    const { error } = await supabase.auth.verifyOtp({
      phone: normalizedPhone,
      token: token.trim(),
      type: 'sms',
    })
    return error ? { message: friendlyError(error) } : null
  }, [])

  const signInWithGoogle = useCallback<AuthContextValue['signInWithGoogle']>(async () => {
    if (!supabase) return { message: 'Supabase is not configured.' }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${publicAppOrigin()}/` },
    })
    return error ? { message: friendlyError(error) } : null
  }, [])

  const signOut = useCallback(async () => {
    if (!supabase) return
    await supabase.auth.signOut()
    setProfile(null)
  }, [])

  const resetPassword = useCallback<AuthContextValue['resetPassword']>(async (email) => {
    if (!supabase) return { message: 'Supabase is not configured.' }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${publicAppOrigin()}/reset-password`,
    })
    return error ? { message: friendlyError(error) } : null
  }, [])

  const updatePassword = useCallback<AuthContextValue['updatePassword']>(async (newPassword) => {
    if (!supabase) return { message: 'Supabase is not configured.' }
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    return error ? { message: friendlyError(error) } : null
  }, [])

  const updateProfile = useCallback<AuthContextValue['updateProfile']>(
    async (patch) => {
      if (!supabase || !session?.user) return { message: 'You must be signed in.' }
      const userId = session.user.id
      const row = {
        display_name: patch.displayName ?? undefined,
        username: patch.username ? patch.username.trim().toLowerCase() : undefined,
        photo_url: patch.photoUrl === undefined ? undefined : patch.photoUrl || null,
        bio: patch.bio === undefined ? undefined : patch.bio || null,
        country: patch.country === undefined ? undefined : patch.country || null,
        preferred_language: patch.preferredLanguage ?? undefined,
      }
      // Upsert keeps the flow working even if the signup trigger is missing.
      const { error } = await supabase.from('profiles').upsert({ id: userId, ...row })
      if (error) return { message: friendlyError(error) }
      await loadProfile(userId)
      return null
    },
    [session, loadProfile],
  )

  const refreshProfile = useCallback(async () => {
    if (session?.user) await loadProfile(session.user.id)
  }, [session, loadProfile])

  const value = useMemo<AuthContextValue>(
    () => ({
      mode: isSupabaseConfigured ? 'live' : 'demo',
      initialized,
      session,
      user: session?.user ?? null,
      profile,
      profileLoading,
      signUp,
      signIn,
      sendEmailOtp,
      sendPhoneOtp,
      verifyEmailOtp,
      verifyPhoneOtp,
      signInWithGoogle,
      signOut,
      resetPassword,
      updatePassword,
      updateProfile,
      refreshProfile,
    }),
    [initialized, session, profile, profileLoading, signUp, signIn, sendEmailOtp, sendPhoneOtp, verifyEmailOtp, verifyPhoneOtp, signInWithGoogle, signOut, resetPassword, updatePassword, updateProfile, refreshProfile],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>')
  return context
}
