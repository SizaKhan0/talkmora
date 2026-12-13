import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/**
 * Supabase client — created only when environment variables are configured.
 *
 * Security: only the *publishable/anon* key belongs in frontend env vars
 * (`.env.local`, git-ignored). The service-role/secret key must never appear
 * in frontend code. All data access is protected by Row Level Security.
 */

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const isSupabaseConfigured: boolean = Boolean(
  supabaseUrl &&
    supabaseKey &&
    supabaseUrl.trim().length > 0 &&
    supabaseKey.trim().length > 0,
)

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!.trim(), supabaseKey!.trim(), {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null

/** Row shape of public.profiles (see supabase/migrations). */
export interface ProfileRow {
  id: string
  username: string | null
  display_name: string
  photo_url: string | null
  bio: string | null
  country: string | null
  preferred_language: string
  online_status: string
  last_seen_at: string | null
  created_at: string
  updated_at: string
}

/** Row shape of public.user_settings. */
export interface UserSettingsRow {
  user_id: string
  auto_translate: boolean
  translate_to: string
  show_original_first: boolean
  speak_translations: boolean
  read_receipts: boolean
  online_visibility: boolean
  notifications_messages: boolean
  notifications_calls: boolean
  notifications_groups: boolean
}
