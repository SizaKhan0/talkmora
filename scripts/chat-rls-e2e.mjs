#!/usr/bin/env node
/**
 * TalkMora — chat creation RLS end-to-end probe & regression suite.
 *
 * Runs on a GitHub Actions runner (reaches Supabase like a real browser).
 * It reproduces the EXACT PostgREST requests the frontend sends (including the
 * `?select=id` + `Prefer: return=representation` round-trip used by
 * `ensureDirectConversation`), captures the failing operation verbatim, then
 * runs the 10 regression cases for conversation creation.
 *
 * Modes:
 *   node scripts/chat-rls-e2e.mjs probe       # root-cause diagnostics (always exits 0)
 *   node scripts/chat-rls-e2e.mjs regression  # 10 cases; exits 1 on failure
 *
 * No service-role keys. All tokens are redacted in output.
 */

import { setTimeout as sleep } from 'node:timers/promises'

const URL = (process.env.VITE_SUPABASE_URL || '').replace(/\/$/, '')
const TIMEOUT_MS = 30_000
const fetchT = (url, opts = {}, retries = 1) =>
  fetch(url, { ...opts, signal: AbortSignal.timeout(TIMEOUT_MS) }).catch((err) => {
    if (retries > 0) return fetchT(url, opts, retries - 1)
    throw err
  })
const ANON = process.env.VITE_SUPABASE_ANON_KEY || ''
const MODE = (process.argv[2] || 'all').toLowerCase()

if (!URL || !ANON) {
  console.error('Missing VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY')
  process.exit(2)
}

const redact = (t) => (t ? `${String(t).slice(0, 10)}…[REDACTED]` : '(none)')

/** Mirror important lines into the Actions annotation channel (API-readable). */
const summaryLines = []
const probeResults = {}
function notice(title, text) {
  summaryLines.push(`${title}: ${text}`)
  const clean = String(text).replace(/\r?\n/g, ' | ').slice(0, 3000)
  console.log(`::notice title=${String(title).replace(/[:\r\n]/g, ' ')}::${clean}`)
}

function authHeaders(jwt, extra = {}) {
  const h = { apikey: ANON, 'Content-Type': 'application/json', ...extra }
  if (jwt) h.Authorization = `Bearer ${jwt}`
  return h
}

function log(label, res, body) {
  const b = typeof body === 'string' ? body : JSON.stringify(body)
  console.log(`  ${label}: HTTP ${res.status} ${b.length > 400 ? b.slice(0, 400) + '…' : b}`)
  const m = `HTTP ${res.status} ${b.slice(0, 300)}`
  probeResults[label.slice(0, 12)] = m // kept for the end-of-run re-emit
  notice(label, m)
}

/* ── temp inbox (mail.tm) ─────────────────────────────────────────────── */
async function createInbox(tag) {
  const domains = await (await fetchT('https://api.mail.tm/domains')).json()
  const domain = (domains['hydra:member'] || domains)[0].domain
  const address = `rls-${tag}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}@${domain}`
  const pw = `Box-${Date.now().toString(36)}`
  await fetchT('https://api.mail.tm/accounts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ address, password: pw }),
  })
  const tok = await (
    await fetchT('https://api.mail.tm/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ address, password: pw }),
    })
  ).json()
  return {
    address,
    async waitFor(match, timeoutMs = 180_000) {
      const deadline = Date.now() + timeoutMs
      while (Date.now() < deadline) {
        const list = await (
          await fetchT('https://api.mail.tm/messages', { headers: { Authorization: `Bearer ${tok.token}` } })
        ).json()
        const hit = (list['hydra:member'] || []).find((m) => match(m.subject || '', m.intro || ''))
        if (hit) {
          const full = await (
            await fetchT(`https://api.mail.tm/messages/${hit.id}`, { headers: { Authorization: `Bearer ${tok.token}` } })
          ).json()
          return `${full.text || ''}\n${(full.html || []).join('\n')}`
        }
        await sleep(5000)
      }
      return null
    },
  }
}

function extractLink(body, needle) {
  const decoded = body.replace(/&amp;/g, '&')
  const m = decoded.match(new RegExp(`https?:\\/\\/[^\\s"'<>\\\\]+${needle}[^\\s"'<>\\\\]*`))
  return m ? m[0] : null
}

/* ── anonymous sign-in (no email needed — escapes the send-rate limit) ── */
async function makeAnonUser(tag) {
  const res = await fetchT(`${URL}/auth/v1/token?grant_type=anonymous`, {
    method: 'POST',
    headers: authHeaders(null),
    body: JSON.stringify({}),
  })
  const session = await res.json().catch(() => ({}))
  if (!res.ok || !session.access_token) {
    throw new Error(`[${tag}] anonymous sign-in failed: HTTP ${res.status} ${session.error_description || session.msg || ''}`)
  }
  notice(`user-${tag}`, `anonymous uid=${session.user.id}`)
  return { id: session.user.id, email: '(anonymous)', jwt: session.access_token }
}

/** Real signup when possible; anonymous sign-in fallback when the mailbox
 *  send-rate limit blocks new confirmation emails. */
async function makeUserResilient(tag) {
  try {
    return await makeUser(tag)
  } catch (err) {
    if (String(err.message).includes('signup failed')) {
      notice(`user-${tag}`, `real signup blocked (${err.message}); falling back to anonymous sign-in`)
      return await makeAnonUser(tag)
    }
    throw err
  }
}

/* ── account setup: signup → confirm → password login ────────────────── */
async function makeUser(tag) {
  const inbox = await createInbox(tag)
  const email = inbox.address
  const password = `Rls${tag}Pass2026!x`
  let signup, signupBody
  let firstAttempt = true
  const deadline = Date.now() + 70 * 60_000
  for (;;) {
    signup = await fetchT(`${URL}/auth/v1/signup`, {
      method: 'POST',
      headers: authHeaders(null),
      body: JSON.stringify({ email, password, data: { display_name: `RLS ${tag}` } }),
    })
    signupBody = await signup.json().catch(() => ({}))
    console.log(`[${tag}] signup: HTTP ${signup.status}${signupBody.error_description ? ` (${signupBody.error_description})` : ''}`)
    if (firstAttempt || signup.status !== 429) {
      notice(`signup-${tag}`, `HTTP ${signup.status} ${signupBody.error_code || ''} ${signupBody.error_description || ''}`.slice(0, 300))
    }
    firstAttempt = false
    if (signup.status !== 429 || Date.now() > deadline) break
    console.log(`[${tag}] email send-rate limited — waiting 5 min for the window to reset…`)
    await sleep(5 * 60_000)
  }
  if (!signup.ok && signup.status !== 422) throw new Error(`signup failed for ${tag}`)

  let login = await fetchT(`${URL}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: authHeaders(null),
    body: JSON.stringify({ email, password }),
  })
  if (!login.ok) {
    const mail = await inbox.waitFor((s) => /confirm|verif/i.test(s))
    if (!mail) throw new Error(`[${tag}] no confirmation email`)
    const link = extractLink(mail, '/auth/v1/verify')
    if (!link) throw new Error(`[${tag}] no verify link in email`)
    await fetchT(link, { redirect: 'manual' })
    await sleep(1500)
    login = await fetchT(`${URL}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: authHeaders(null),
      body: JSON.stringify({ email, password }),
    })
  }
  const session = await login.json().catch(() => ({}))
  if (!login.ok || !session.access_token) throw new Error(`[${tag}] login failed: HTTP ${login.status} ${session.error_description || ''}`)
  console.log(`[${tag}] authenticated, jwt=${redact(session.access_token)}`)
  return { id: session.user.id, email, jwt: session.access_token }
}

/* ── the exact frontend request (ensureDirectConversation v1) ────────── */
async function frontendCreateConversation(jwt, createdBy) {
  const res = await fetchT(`${URL}/rest/v1/conversations?select=id`, {
    method: 'POST',
    headers: authHeaders(jwt, { Prefer: 'return=representation' }),
    body: JSON.stringify({ kind: 'direct', created_by: createdBy }),
  })
  const body = await res.text()
  return { res, body }
}

async function probe() {
  console.log('\n════ PROBE — exact failing operation (mirrors src/lib/db.ts) ════')

  const settings = await fetchT(`${URL}/auth/v1/settings`, { headers: { apikey: ANON } })
  log('P0 auth settings (public endpoint — provider/autoconfirm config)', settings, await settings.text())

  const openapi = await fetchT(`${URL}/rest/v1/`, {
    headers: { apikey: ANON, Accept: 'application/openapi+json' },
  })
  console.log(`  P0b rest openapi as anon: HTTP ${openapi.status}`)

  const anon = await fetchT(`${URL}/rest/v1/conversations?select=id&limit=1`, { headers: authHeaders(null) })
  log('P1 anon select conversations', anon, await anon.text())

  const a = await makeUserResilient('a')
  const b = await makeUserResilient('b')
  console.log(`A=${a.id}  B=${b.id}`)
  notice('test users', `A=${a.id} B=${b.id}`)

  const p2 = await frontendCreateConversation(a.jwt, a.id)
  log('P2 frontend request (POST ?select=id, return=representation, created_by=self)', p2.res, p2.body)

  const p3 = await fetchT(`${URL}/rest/v1/conversations`, {
    method: 'POST',
    headers: authHeaders(a.jwt, { Prefer: 'return=minimal' }),
    body: JSON.stringify({ kind: 'direct', created_by: a.id }),
  })
  log('P3 differential (NO ?select, return=minimal, same body)', p3.res, await p3.text())

  const p4 = await fetchT(`${URL}/rest/v1/conversations`, {
    method: 'POST',
    headers: authHeaders(a.jwt, { Prefer: 'return=minimal' }),
    body: JSON.stringify({ kind: 'direct', created_by: b.id }),
  })
  log('P4 impersonation (created_by=B, as A) — must be rejected', p4.res, await p4.text())

  console.log('  JWT A:', redact(a.jwt), ' JWT B:', redact(b.jwt))
  return { a, b }
}

/* ── the 10 regression cases ─────────────────────────────────────────── */
const results = []
function record(n, name, pass, detail = '') {
  results.push({ n, name, pass })
  console.log(`  ${pass ? 'PASS' : 'FAIL'}  ${n}. ${name}${detail ? ` — ${detail}` : ''}`)
  notice(`R${n} ${pass ? 'PASS' : 'FAIL'}`, `${name} — ${detail}`)
}

async function rpc(jwt, fn, args) {
  const res = await fetchT(`${URL}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    headers: authHeaders(jwt),
    body: JSON.stringify(args),
  })
  const body = await res.text()
  return { res, body }
}

async function regression() {
  console.log('\n════ REGRESSION — 10 cases ════')
  const a = await makeUserResilient('c')
  const b = await makeUserResilient('d')
  let directId = null

  // 1 — authenticated user creates a direct conversation
  let r = await rpc(a.jwt, 'create_direct_conversation', { other_id: b.id })
  let parsed = {}
  try {
    parsed = JSON.parse(r.body)
  } catch {}
  directId = typeof parsed === 'string' ? parsed : (parsed?.conversation_id ?? parsed?.id ?? null)
  record(1, 'Authenticated user creates a direct conversation', r.res.ok && !!directId, `HTTP ${r.res.status} ${r.res.ok ? '' : r.body.slice(0, 160)}`)

  // 2 — recipient is added as a member
  if (directId) {
    const members = await fetchT(`${URL}/rest/v1/conversation_members?select=user_id,role&conversation_id=eq.${directId}`, {
      headers: authHeaders(a.jwt),
    })
    const rows = await members.json()
    const ids = new Set((rows || []).map((x) => x.user_id))
    record(2, 'Recipient added as member', ids.has(a.id) && ids.has(b.id), `${ids.size} members`)
  } else record(2, 'Recipient added as member', false, 'no conversation')

  // 3 — creator can read the conversation after membership
  if (directId) {
    const read = await fetchT(`${URL}/rest/v1/conversations?id=eq.${directId}&select=id`, { headers: authHeaders(a.jwt) })
    const rows = await read.json()
    record(3, 'Creator can read the conversation', read.ok && Array.isArray(rows) && rows.length === 1, `HTTP ${read.status}`)
  } else record(3, 'Creator can read the conversation', false, 'no conversation')

  // 4 — authenticated user creates a group
  r = await rpc(a.jwt, 'create_group_conversation', { title: 'RLS regression group', description: 'suite', member_ids: [b.id] })
  try {
    parsed = JSON.parse(r.body)
  } catch {}
  const groupId = typeof parsed === 'string' ? parsed : (parsed?.conversation_id ?? parsed?.id ?? null)
  record(4, 'Authenticated user creates a group', r.res.ok && !!groupId, `HTTP ${r.res.status} ${r.res.ok ? '' : r.body.slice(0, 160)}`)

  // 5 — group owner and members added correctly
  if (groupId) {
    const members = await fetchT(`${URL}/rest/v1/conversation_members?select=user_id,role&conversation_id=eq.${groupId}`, {
      headers: authHeaders(a.jwt),
    })
    const rows = await members.json()
    const owner = (rows || []).find((x) => x.role === 'owner')
    const ids = new Set((rows || []).map((x) => x.user_id))
    record(5, 'Group owner + members added', owner?.user_id === a.id && ids.has(b.id), `${(rows || []).length} rows`)
  } else record(5, 'Group owner + members added', false, 'no group')

  // 6 — unauthenticated users cannot create conversations
  r = await fetchT(`${URL}/rest/v1/conversations`, {
    method: 'POST',
    headers: authHeaders(null, { Prefer: 'return=minimal' }),
    body: JSON.stringify({ kind: 'direct', created_by: a.id }),
  })
  record(6, 'Unauthenticated create rejected', !r.ok, `HTTP ${r.status}`)

  // 7 — cannot impersonate another user via created_by
  r = await fetchT(`${URL}/rest/v1/conversations`, {
    method: 'POST',
    headers: authHeaders(a.jwt, { Prefer: 'return=minimal' }),
    body: JSON.stringify({ kind: 'direct', created_by: b.id }),
  })
  record(7, 'Impersonation via created_by rejected', !r.ok, `HTTP ${r.status}`)

  // 8 — users cannot access conversations they do not belong to
  let ok8 = true
  let d8 = ''
  if (directId) {
    const read = await fetchT(`${URL}/rest/v1/conversations?id=eq.${directId}&select=id`, { headers: authHeaders(b.jwt) })
    const rows = await read.json().catch(() => [])
    const invisible = !(read.ok && Array.isArray(rows) && rows.length > 0)
    const add = await fetchT(`${URL}/rest/v1/conversation_members`, {
      method: 'POST',
      headers: authHeaders(b.jwt, { Prefer: 'return=minimal' }),
      body: JSON.stringify({ conversation_id: directId, user_id: b.id, role: 'owner' }),
    })
    ok8 = invisible && !add.ok
    d8 = `stranger read ${read.status}/${(rows || []).length} rows, self-insert HTTP ${add.status}`
  }
  record(8, 'No access for non-members', ok8, d8)

  // 9 — duplicate direct chats handled safely
  if (directId) {
    const again = await rpc(a.jwt, 'create_direct_conversation', { other_id: b.id })
    let second = null
    try {
      const p = JSON.parse(again.body)
      second = typeof p === 'string' ? p : (p?.conversation_id ?? p?.id ?? null)
    } catch {}
    record(9, 'Duplicate direct chat returns same conversation', again.res.ok && second === directId, `first=${directId?.slice(0, 8)} second=${second?.slice(0, 8)}`)
  } else record(9, 'Duplicate direct chat returns same conversation', false, 'no conversation')

  // 10 — failed membership creation leaves no orphaned conversation
  const before = await fetchT(`${URL}/rest/v1/conversations?select=id`, { headers: authHeaders(a.jwt) })
  const beforeRows = await before.json().catch(() => [])
  const bad = await rpc(a.jwt, 'create_direct_conversation', { other_id: '00000000-0000-4000-8000-000000000000' })
  const after = await fetchT(`${URL}/rest/v1/conversations?select=id`, { headers: authHeaders(a.jwt) })
  const afterRows = await after.json().catch(() => [])
  record(10, 'Failed creation leaves no orphan conversation', !bad.res.ok && (beforeRows || []).length === (afterRows || []).length, `bad call HTTP ${bad.res.status}, count ${(beforeRows || []).length}→${(afterRows || []).length}`)

  const failed = results.filter((x) => !x.pass)
  console.log(`\n════ ${results.length - failed.length}/${results.length} regression cases passed ════`)
  if (failed.length && MODE !== 'probe') process.exit(1)
}

try {
  if (MODE !== 'regression') await probe()
  if (MODE !== 'probe') await regression()
} catch (err) {
  console.error('E2E crashed:', err.message)
  notice('E2E crashed', err.message)
  flushSummary()
  process.exit(1)
}
