#!/usr/bin/env node
/**
 * TalkMora auth flow E2E test.
 *
 * Runs against the LIVE Supabase project with only the publishable (anon) key
 * and a temporary inbox (mail.tm, guerrillamail fallback). Verifies the whole
 * chain the product promises:
 *
 *   Signup -> confirmation email -> verify link redirects to PUBLIC /login?verified=1
 *   -> login -> logout -> forgot password -> recovery email -> verify link
 *   redirects to PUBLIC /reset-password -> password update -> login with new
 *   password (old password rejected).
 *
 * No service-role keys, no database writes, no user resets.
 */

import { setTimeout as sleep } from 'node:timers/promises'

const SUPABASE_URL = (process.env.VITE_SUPABASE_URL || '').replace(/\/$/, '')
const ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY || ''
const PUBLIC = (process.env.VITE_PUBLIC_APP_URL || '').replace(/\/$/, '')

if (!SUPABASE_URL || !ANON_KEY || !PUBLIC) {
  console.error('Missing VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY / VITE_PUBLIC_APP_URL')
  process.exit(2)
}

const results = []
function record(name, pass, detail = '') {
  results.push({ name, pass, detail })
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`)
}

const emailUser = `flowtest-${Date.now().toString(36)}`
const PASSWORD = `TalkmoraFlow2026!x`
const NEW_PASSWORD = `TalkmoraReset2026!y`

// ---------------------------------------------------------------------------
// Temporary inbox: mail.tm first, guerrillamail fallback.
// ---------------------------------------------------------------------------
async function createInbox() {
  // --- mail.tm ---
  try {
    const domains = await (await fetch('https://api.mail.tm/domains')).json()
    const domain = (domains['hydra:member'] || domains)?.[0]?.domain
    if (domain) {
      const address = `${emailUser}-${Math.random().toString(36).slice(2, 6)}@${domain}`
      const boxPassword = `Box-${Date.now().toString(36)}`
      const created = await fetch('https://api.mail.tm/accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address, password: boxPassword }),
      })
      if (created.ok) {
        const tok = await (
          await fetch('https://api.mail.tm/token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ address, password: boxPassword }),
          })
        ).json()
        if (tok.token) {
          console.log(`Inbox (mail.tm): ${address}`)
          return {
            address,
            waitFor: async (match, timeoutMs = 180_000) => {
              const deadline = Date.now() + timeoutMs
              while (Date.now() < deadline) {
                const list = await (
                  await fetch('https://api.mail.tm/messages', {
                    headers: { Authorization: `Bearer ${tok.token}` },
                  })
                ).json()
                const messages = list['hydra:member'] || []
                const hit = messages.find((m) => match(m.subject || '', m.intro || ''))
                if (hit) {
                  const full = await (
                    await fetch(`https://api.mail.tm/messages/${hit.id}`, {
                      headers: { Authorization: `Bearer ${tok.token}` },
                    })
                  ).json()
                  return { subject: full.subject || hit.subject, body: `${full.text || ''}\n${(full.html || []).join('\n')}` }
                }
                await sleep(5000)
              }
              return null
            },
          }
        }
      }
    }
  } catch (err) {
    console.log(`mail.tm unavailable (${err.message}), trying guerrillamail`)
  }

  // --- guerrillamail fallback ---
  const init = await (
    await fetch('https://api.guerrillamail.com/ajax.php?f=get_email_address&ip=127.0.0.1&agent=authflow')
  ).json()
  if (!init.email_addr) throw new Error('No temporary inbox available')
  const sid = init.sid_token
  console.log(`Inbox (guerrillamail): ${init.email_addr}`)
  return {
    address: init.email_addr,
    waitFor: async (match, timeoutMs = 180_000) => {
      const deadline = Date.now() + timeoutMs
      let seq = 0
      while (Date.now() < deadline) {
        const check = await (
          await fetch(`https://api.guerrillamail.com/ajax.php?f=check_email&sid_token=${sid}&seq=${seq}`)
        ).json()
        for (const m of check.list || []) {
          if (match(m.mail_subject || '', m.mail_excerpt || '')) {
            seq += 1
            const full = await (
              await fetch(`https://api.guerrillamail.com/ajax.php?f=fetch_email&sid_token=${sid}&email_id=${m.mail_id}`)
            ).json()
            return { subject: full.mail_subject || m.mail_subject, body: `${full.mail_body || ''}\n${full.mail_text || ''}` }
          }
        }
        await sleep(6000)
      }
      return null
    },
  }
}

function extractVerifyLink(body) {
  const decoded = body.replace(/&amp;/g, '&')
  const m = decoded.match(/https?:\/\/[^\s"'<>\\]+\/auth\/v1\/verify[^\s"'<>\\]*/)
  return m ? m[0] : null
}

function fragmentParams(location) {
  try {
    const hash = new URL(location).hash.replace(/^#/, '')
    return Object.fromEntries(new URLSearchParams(hash))
  } catch {
    return {}
  }
}

async function followRedirect(link) {
  const res = await fetch(link, { redirect: 'manual' })
  return { status: res.status, location: res.headers.get('location') || '' }
}

// ---------------------------------------------------------------------------
// The flow
// ---------------------------------------------------------------------------
async function main() {
  console.log(`Target: ${SUPABASE_URL}\nPublic: ${PUBLIC}\nTest identity: ${emailUser}@mail.tm (address set at inbox creation)\n`)

  const inbox = await createInbox()
  const email = inbox.address

  const auth = (body, extra = {}) => ({
    method: 'POST',
    headers: { apikey: ANON_KEY, 'Content-Type': 'application/json', ...extra },
    body: JSON.stringify(body),
  })

  // 1. Signup
  const signup = await fetch(
    `${SUPABASE_URL}/auth/v1/signup`,
    auth({
      email,
      password: PASSWORD,
      data: { display_name: 'Auth Flow Test' },
      emailRedirectTo: `${PUBLIC}/login?verified=1`,
    }),
  )
  const signupBody = await signup.json().catch(() => ({}))
  record('1. Signup accepted (200/201)', signup.ok, `status=${signup.status}${signupBody.error_description ? ` (${signupBody.error_description})` : ''}`)
  if (!signup.ok) return finish()

  // 2. Confirmation email arrives with a verify link
  const mail1 = await inbox.waitFor((subject) => /confirm|verif/i.test(subject))
  record('2. Confirmation email received', !!mail1, mail1 ? `subject="${mail1.subject}"` : 'no confirmation email within timeout')
  if (!mail1) return finish()
  const link1 = extractVerifyLink(mail1.body)
  record('3. Confirmation link points at supabase /auth/v1/verify', !!link1, link1 ? `${link1.slice(0, 90)}…` : 'no verify URL in email body')
  if (!link1) return finish()
  record('   …carries redirect_to=/login?verified=1', link1.includes('login%3Fverified%3D1') || link1.includes('login?verified=1'), '')

  // 3. Verification redirect must land on the PUBLIC /login?verified=1
  const redir1 = await followRedirect(link1)
  const okRedirect1 =
    (redir1.status === 302 || redir1.status === 303) &&
    redir1.location.startsWith(`${PUBLIC}/login?verified=1`)
  record('4. Verify link redirects to PUBLIC /login?verified=1', okRedirect1, `status=${redir1.status} location=${redir1.location.slice(0, 110)}`)
  const fragments = fragmentParams(redir1.location)
  if (fragments.access_token) record('   …redirect carries session tokens (link is live)', true, `token_type=${fragments.token_type || fragments.type || 'n/a'}`)

  // The landing page itself must load (no 403 traffic-token wall on the public host)
  const landing = await fetch(redir1.location.split('#')[0])
  record('5. Public /login page loads (200)', landing.ok, `status=${landing.status}`)

  // 4. Login after verification
  const login = await fetch(
    `${SUPABASE_URL}/auth/v1/token?grant_type=password`,
    auth({ email, password: PASSWORD }),
  )
  const loginBody = await login.json().catch(() => ({}))
  record('6. Login after verification (200 + JWT)', login.ok && !!loginBody.access_token, `status=${login.status}${loginBody.error_description ? ` (${loginBody.error_description})` : ''}`)
  if (!login.ok) return finish()
  const jwt = loginBody.access_token

  // 5. Logout
  const logout = await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
    method: 'POST',
    headers: { apikey: ANON_KEY, Authorization: `Bearer ${jwt}` },
  })
  record('7. Logout (204)', logout.status === 204 || logout.ok, `status=${logout.status}`)

  // 6. Forgot password
  const recover = await fetch(
    `${SUPABASE_URL}/auth/v1/recover`,
    auth({ email }, { Authorization: `Bearer ${ANON_KEY}` }),
  )
  const recoverBody = await recover.json().catch(() => ({}))
  record('8. Recovery request accepted', recover.ok, `status=${recover.status}${recoverBody.error_description ? ` (${recoverBody.error_description})` : ''}`)
  if (!recover.ok) return finish()

  // 7. Recovery email with a verify link redirecting to /reset-password
  const mail2 = await inbox.waitFor((subject) => /reset|recover|password/i.test(subject))
  record('9. Recovery email received', !!mail2, mail2 ? `subject="${mail2.subject}"` : 'no recovery email within timeout')
  if (!mail2) return finish()
  const link2 = extractVerifyLink(mail2.body)
  record('10. Recovery link carries redirect_to=/reset-password', !!link2 && link2.includes('reset-password'), link2 ? '' : 'no verify URL in email body')
  if (!link2) return finish()

  const redir2 = await followRedirect(link2)
  const okRedirect2 =
    (redir2.status === 302 || redir2.status === 303) &&
    redir2.location.startsWith(`${PUBLIC}/reset-password`)
  record('11. Recovery link redirects to PUBLIC /reset-password', okRedirect2, `status=${redir2.status} location=${redir2.location.slice(0, 110)}`)
  const fragments2 = fragmentParams(redir2.location)
  const resetToken = fragments2.access_token
  record('12. Reset redirect carries access token for the password form', !!resetToken, resetToken ? '' : `location=${redir2.location.slice(0, 110)}`)

  const resetPage = await fetch(redir2.location.split('#')[0])
  record('13. Public /reset-password page loads (200)', resetPage.ok, `status=${resetPage.status}`)

  if (resetToken) {
    // 8. Update password using the token from the redirect (exactly what the app does)
    const update = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      method: 'PUT',
      headers: { apikey: ANON_KEY, Authorization: `Bearer ${resetToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: NEW_PASSWORD }),
    })
    record('14. Password update via reset token (200)', update.ok, `status=${update.status}`)

    // 9. Login with the new password; the old one must be rejected
    const relogin = await fetch(
      `${SUPABASE_URL}/auth/v1/token?grant_type=password`,
      auth({ email, password: NEW_PASSWORD }),
    )
    record('15. Login with NEW password (200)', relogin.ok, `status=${relogin.status}`)
    const old = await fetch(
      `${SUPABASE_URL}/auth/v1/token?grant_type=password`,
      auth({ email, password: PASSWORD }),
    )
    record('16. OLD password rejected (400)', !old.ok, `status=${old.status}`)
  } else {
    record('14-16. Password reset steps', false, 'skipped: no access token on reset redirect')
  }
}

function finish() {
  const failed = results.filter((r) => !r.pass)
  console.log(`\n=== ${results.length - failed.length}/${results.length} checks passed ===`)
  if (failed.length) {
    console.log('Failed: ' + failed.map((f) => f.name).join(' | '))
    process.exit(1)
  }
  process.exit(0)
}

main().catch((err) => {
  console.error('E2E crashed:', err)
  process.exit(1)
}).finally(() => {
  if (results.length) finish()
})
