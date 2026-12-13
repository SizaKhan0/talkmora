/**
 * Integration points for TalkMora's future backend services.
 *
 * This batch ships a frontend foundation only — no provider is connected yet.
 * Real credentials belong in `.env.local` (see `.env.example`) and must never be
 * committed to the repository. Readiness checks below power the "Integrations"
 * panel in Settings so the UI is honest about what is (and is not) working.
 */

const env = import.meta.env

export interface IntegrationInfo {
  id: 'supabase' | 'livekit' | 'huggingface' | 'cloudflare'
  name: string
  description: string
  /** What this integration will power once connected. */
  powers: string[]
  /** Env vars that must be configured (names only — never values). */
  envVars: string[]
  configured: boolean
}

function has(...names: string[]): boolean {
  return names.every((name) => {
    const value = env[name] as string | undefined
    return typeof value === 'string' && value.trim().length > 0
  })
}

export function integrations(): IntegrationInfo[] {
  return [
    {
      id: 'supabase',
      name: 'Supabase',
      description: 'Authentication, user profiles and the TalkMora database.',
      powers: ['Sign-in & accounts', 'User profiles', 'Conversation storage'],
      envVars: ['VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY'],
      configured: has('VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY'),
    },
    {
      id: 'livekit',
      name: 'LiveKit',
      description: 'Real-time voice/video calls and live multilingual rooms.',
      powers: ['Audio & video calls', 'Live Conversation rooms', 'Voice streaming'],
      envVars: ['VITE_LIVEKIT_URL', 'VITE_LIVEKIT_API_KEY'],
      configured: has('VITE_LIVEKIT_URL', 'VITE_LIVEKIT_API_KEY'),
    },
    {
      id: 'huggingface',
      name: 'Hugging Face',
      description: 'Open translation and speech models for text & voice translation.',
      powers: ['Text translation', 'Voice translation', 'Live captions'],
      envVars: ['VITE_HUGGINGFACE_API_TOKEN'],
      configured: has('VITE_HUGGINGFACE_API_TOKEN'),
    },
    {
      id: 'cloudflare',
      name: 'Cloudflare',
      description: 'Edge delivery, media storage (R2) and Workers for secure server logic.',
      powers: ['Media & file storage', 'Edge API (Workers)', 'Global CDN delivery'],
      envVars: ['VITE_CLOUDFLARE_R2_PUBLIC_URL'],
      configured: has('VITE_CLOUDFLARE_R2_PUBLIC_URL'),
    },
  ]
}

/** True when a real translation provider is available (used to label demo output). */
export function translationProviderReady(): boolean {
  return has('VITE_HUGGINGFACE_API_TOKEN')
}

/** True when real-time call infrastructure is available. */
export function callsProviderReady(): boolean {
  return has('VITE_LIVEKIT_URL', 'VITE_LIVEKIT_API_KEY')
}
