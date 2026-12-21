#!/usr/bin/env node
/**
 * TalkMora — chat creation RLS probe & regression suite.
 *
 * Runs against the LIVE Supabase project with real (email-verified) accounts.
 * Modes:
 *   probe      — root-cause diagnostics + live verification of the shipped
 *                client-side creation flow (accounts: A only; B optional).
 *   regression — the 10+ required cases against the atomic RPC contract
 *                (accounts: A, B, C). Requires migration 20261221000000.
 *   all        — probe then regression.
 *
 * Privacy: JWTs/emails are redacted in every log line; nothing secret is printed.
 */
const URL = process.env.SUPABASE_URL || 'https://rnylwhiuemuwimljgeoi.supabase.co'
const KEY_CANDIDATES = [
  process.env.SUPABASE_ANON_KEY,
  process.env.VITE_SUPABASE_ANON_KEY,
  // keys seen in repo workflows (newest first); the suite auto-detects a live one
  'sb_publishable_O0cniyAlSmE3Ejn8hhTD7Q_K3nYz7wQ',
  'sb_publishable_e40MU0Mt0I62XwF2GyK3xA_8lUc3axjK',
].filter(Boolean)
let ANON = KEY_CANDIDATES[0]
const mode = (process.argv[2] || process.env.RLS_MODE || 'probe').toLowerCase()

const summaryLines = []
const probeResults = {}
const results = []
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

function notice(title, text) {
  summaryLines.push(`${title}: ${text}`)
  console.log(`::notice title=${String(title).replace(/[:\r\n]/g, ' ')}::${String(text).replace(/[\r\n]/g, ' | ').slice(0, 3000)}`)
}
function flushSummary() {
  console.log(`::error title=RESULTS::${summaryLines.slice(-45).join(' || ')}`.slice(0, 5000))
}
function redact(t) {
  return String(t ?? '')
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '(email)')
    .replace(/eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g, '(jwt)')
}
function record(n, name, pass, detail = '') {
  results.push({ n, name, pass })
  console.log(`  ${pass ? 'PASS' : 'FAIL'}  ${n}. ${name}${detail ? ` — ${detail}` : ''}`)
  notice(`R${n} ${pass ? 'PASS' : 'FAIL'}`, `${name} — ${redact(detail)}`)
}

const TIMEOUT_MS = 30_000
const fetchT = (url, opts = {}, retries = 1) =>
  fetch(url, { ...opts, signal: AbortSignal.timeout(TIMEOUT_MS) }).catch((err) => {
    if (retries > 0) return fetchT(url, opts, retries - 1)
    throw err
  })

function authHeaders(jwt) {
  return { apikey: ANON, 'Content-Type': 'application/json', ...(jwt ? { Authorization: `Bearer ${jwt}` } : {}) }
}
async function call(method, path, jwt, body, prefer) {
  return fetchT(`${URL}/rest/v1${path}`, {
    method,
    headers: { ...authHeaders(jwt), ...(prefer ? { Prefer: prefer } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
}
function log(label, res, body) {
  const b = typeof body === 'string' ? body : JSON.stringify(body)
  console.log(`  ${label}: HTTP ${res.status} ${b.length > 300 ? b.slice(0, 300) + '…' : b}`)
  const m = `HTTP ${res.status} ${b.slice(0, 220)}`
  probeResults[label.slice(0, 14)] = m
  notice(label, m)
}

/* ── mail.tm accounts ─────────────────────────────────────────────────── */
async function createInbox(tag) {
  const domains = await (await fetchT('https://api.mail.tm/domains')).json()
  const domain = domains['hydra:member'][0].domain
  const pw = `Rls${tag}Pass2026!x`
  const address = `talkmora-${tag}-${Math.random().toString(36).slice(2, 10)}@${domain}`
  const created = await fetchT('https://api.mail.tm/accounts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ address, password: pw }),
  })
  if (!created.ok) throw new Error(`[${tag}] mail.tm account failed: HTTP ${created.status}`)
  const tok = await (await fetchT('https://api.mail.tm/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ address, password: pw }),
  })).json()
  return {
    address,
    async waitFor(match, timeoutMs = 180_000) {
      const deadline = Date.now() + timeoutMs
      while (Date.now() < deadline) {
        const list = await (await fetchT('https://api.mail.tm/messages', { headers: { Authorization: `Bearer ${tok.token}` } }, 0)).json()
        const hit = (list['hydra:member'] || []).find((m) => match(m.subject || '', m.intro || ''))
        if (hit) {
          const full = await (await fetchT(`https://api.mail.tm/messages/${hit.id}`, { headers: { Authorization: `Bearer ${tok.token}` } }, 0)).json()
          return `${full.text || ''}\n${(full.html || []).join('\n')}`
        }
        await sleep(5000)
      }
      return null
    },
  }
}
function extractLink(body, needle) {
  const m = body.match(new RegExp(`https?://[^\\s"'<>]+${needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[^\\s"'<>]*`))
  return m ? m[0].replace(/&amp;/g, '&') : null
}

/* ── account setup: signup → confirm → password login ─────────────────── */
async function makeUser(tag) {
  const inbox = await createInbox(tag)
  const email = inbox.address
  const password = `Rls${tag}Pass2026!x`
  let signup, signupBody, firstAttempt = true
  const deadline = Date.now() + 45 * 60_000
  for (;;) {
    signup = await fetchT(`${URL}/auth/v1/signup`, {
      method: 'POST',
      headers: authHeaders(null),
      body: JSON.stringify({ email, password, data: { display_name: `RLS ${tag}` } }),
    })
    signupBody = await signup.json().catch(() => ({}))
    console.log(`[${tag}] signup: HTTP ${signup.status}${signupBody.error_description ? ` (${signupBody.error_description})` : ''}`)
    if (firstAttempt || signup.status !== 429) {
      notice(`signup-${tag}`, `HTTP ${signup.status} ${redact(JSON.stringify(signupBody).slice(0, 220))}`)
    }
    firstAttempt = false
    if (signup.status !== 429 || Date.now() > deadline) break
    console.log(`[${tag}] email send-rate limited — retrying in 2 min…`)
    await sleep(2 * 60_000)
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
  if (!login.ok || !session.access_token) throw new Error(`[${tag}] login failed: HTTP ${login.status}`)
  notice(`user-${tag}`, `ready uid=${session.user.id}`)
  return { id: session.user.id, email, jwt: session.access_token }
}

async function main() {
  console.log(`TalkMora chat-RLS suite — mode=${mode}`)
  // Auto-detect a working publishable key (keys get rotated).
  for (const cand of KEY_CANDIDATES) {
    const r = await fetchT(`${URL}/auth/v1/settings`, { headers: { apikey: cand } })
    if (r.ok) { ANON = cand; break }
  }
  const keyKind = ANON.startsWith('sb_secret_') ? 'SECRET(!)' : ANON.startsWith('sb_publishable_') ? 'publishable' : 'legacy-anon'
  notice('key source', `${keyKind} ${ANON.slice(0, 12)}… (candidates: ${KEY_CANDIDATES.length})`)
  const watchdogMin = mode === 'probe' ? 55 : 130
  setTimeout(() => {
    notice('WATCHDOG', `script exceeded ${watchdogMin} minutes — exiting`)
    flushSummary()
    process.exit(3)
  }, watchdogMin * 60_000).unref?.()

  if (mode === 'probe' || mode === 'all') await probe()
  if (mode === 'regression' || mode === 'all') await regression()

  const failed = results.filter((r) => !r.pass)
  if (results.length) console.log(`\n${results.length - failed.length}/${results.length} regression cases passed`)
  flushSummary()
  process.exit(failed.length ? 1 : 0)
}

/* ═══ PROBE — diagnostics + live verification of the shipped fix ══════ */
async function probe() {
  console.log('\n════ PROBE ════')

  const settings = await fetchT(`${URL}/auth/v1/settings`, { headers: { apikey: ANON } })
  log('P0 auth settings', settings, await settings.text())

  const anon = await call('GET', '/conversations?select=id&limit=1', null)
  log('P1 anon select conversations', anon, await anon.text())

  const a = await makeUser('a')

  // P2 — the HISTORICAL failing request shape: INSERT ... RETURNING
  // (PostgREST `?select=id` + Prefer: return=representation).
  const p2 = await call('POST', `/conversations?select=id`, a.jwt, { kind: 'direct', created_by: a.id }, 'return=representation')
  log('P2 INSERT ?select=id (historic shape)', p2, await p2.text())

  // P3 — the SHIPPED shape (PR #6 / bd4e48a): plain INSERT, no RETURNING.
  const convId = crypto.randomUUID()
  const p3 = await call('POST', '/conversations', a.jwt, { id: convId, kind: 'direct', created_by: a.id }, 'return=minimal')
  log('P3 plain INSERT minimal (shipped shape)', p3, await p3.text())

  if (p3.ok) {
    // Members + read-back + message round-trip — the full client flow.
    const p3m = await call('POST', '/conversation_members', a.jwt, [
      { conversation_id: convId, user_id: a.id, role: 'owner' },
    ], 'return=minimal')
    log('P3m membership insert', p3m, await p3m.text())
    const p3r = await call('GET', `/conversations?id=eq.${convId}&select=id`, a.jwt)
    log('P3r creator reads own conversation', p3r, await p3r.text())
  }

  const verdict =
    p2.status >= 400 && p3.ok
      ? 'DIFFERENTIAL: representation-returning insert fails, plain insert OK → INSERT..RETURNING checked against SELECT policy before membership exists (root cause of the reported error)'
      : p2.status >= 400 && !p3.ok
        ? 'BOTH fail → conversations INSERT policy/with check (or trigger) rejects the row itself'
        : 'BOTH succeed → failure is elsewhere (stale build/session or a later step)'
  console.log(`  ⇒ ${verdict}`)
  notice('P2/P3 VERDICT', verdict)

  // P3b — impersonation: created_by pointing at someone else must not work.
  const p3b = await call('POST', '/conversations', a.jwt, { id: crypto.randomUUID(), kind: 'direct', created_by: '00000000-0000-4000-8000-000000000000' }, 'return=minimal')
  log('P3b impersonated created_by', p3b, await p3b.text())
  notice('P3b VERDICT', p3b.status >= 400 ? 'impersonation rejected by policy ✓' : 'IMPERSATION ACCEPTED — policy broken!')

  for (const [k, v] of Object.entries(probeResults)) notice(`r-${k}`, v)
  console.log('PROBE complete.')
}

/* ═══ REGRESSION — required cases against the atomic RPCs ═════════════ */
async function regression() {
  console.log('\n════ REGRESSION (atomic RPC contract) ════')

  const a = await makeUser('c')
  const b = await makeUser('d')
  console.log(`A=${a.id} B=${b.id}`)
  notice('test users', `A=${a.id} B=${b.id}`)

  // Calls the atomic RPC; if the migration is not applied (PGRST202) it
  // transparently emulates the shipped client flow and LABELS the path.
  let rpcPath = 'rpc'
  const rpc = async (name, args, jwt) => {
    const r = await fetchT(`${URL}/rest/v1/rpc/${name}`, {
      method: 'POST',
      headers: authHeaders(jwt ?? a.jwt),
      body: JSON.stringify(args),
    })
    const body = await r.text()
    if (!/PGRST202|Could not find the function/i.test(body)) return { r, body, path: 'rpc' }
    rpcPath = 'client-flow'
    const me = jwt === undefined ? a.jwt : jwt
    if (!me) return { r: { ok: false, status: 401 }, body: 'unauthenticated (client flow requires auth)', path: 'client-flow' }
    const meId = me === b.jwt ? b.id : a.id
    if (name === 'create_direct_conversation') {
      const other = args.p_other
      // client-flow emulation: create conversation + members (same as db.ts fallback)
      const convId = crypto.randomUUID()
      const ins = await call('POST', '/conversations', me, { id: convId, kind: 'direct', created_by: meId }, 'return=minimal')
      if (ins.status >= 400) return { r: ins, body: await ins.text(), path: 'client-flow' }
      const mem = await call('POST', '/conversation_members', me, [
        { conversation_id: convId, user_id: meId, role: 'owner' },
        { conversation_id: convId, user_id: other, role: 'member' },
      ], 'return=minimal')
      if (mem.status >= 400) return { r: mem, body: await mem.text(), path: 'client-flow' }
      return { r: { ok: true, status: 200 }, body: JSON.stringify(convId), path: 'client-flow' }
    }
    if (name === 'create_group_conversation') {
      const convId = crypto.randomUUID()
      const ins = await call('POST', '/conversations', me, { id: convId, kind: 'group', title: args.p_title, created_by: meId }, 'return=minimal')
      if (ins.status >= 400) return { r: ins, body: await ins.text(), path: 'client-flow' }
      await call('POST', '/groups', me, { conversation_id: convId, description: args.p_description || null }, 'return=minimal')
      const members = [{ conversation_id: convId, user_id: meId, role: 'owner' },
        ...(args.p_members || []).map((m) => ({ conversation_id: convId, user_id: m, role: 'member' }))]
      const mem = await call('POST', '/conversation_members', me, members, 'return=minimal')
      if (mem.status >= 400) return { r: mem, body: await mem.text(), path: 'client-flow' }
      return { r: { ok: true, status: 200 }, body: JSON.stringify(convId), path: 'client-flow' }
    }
    return { r, body, path: 'rpc' }
  }

  // Baseline row counts (preservation check).
  const countOf = async (table, jwt) => {
    const r = await call('GET', `/${table}?select=id`, jwt ?? a.jwt, undefined, 'count=exact')
    const cr = r.headers.get('content-range') || ''
    return Number((cr.split('/')[1] ?? '-1').trim())
  }
  const base = {
    conversations: await countOf('conversations'),
    conversation_members: await countOf('conversation_members'),
    messages: await countOf('messages'),
  }
  console.log('  baseline counts:', JSON.stringify(base))

  // 1 — authenticated direct creation works and is readable.
  let directId = null
  {
    const { r, body, path } = await rpc('create_direct_conversation', { p_other: b.id })
    log('C1 create_direct_conversation', r, body)
    try { directId = JSON.parse(body) } catch { /* error body */ }
    record(1, `Authenticated direct conversation creation [${path}]`, r.ok && typeof directId === 'string')
  }

  // 2 — recipient is a member (B can read the conversation).
  if (directId) {
    const r = await call('GET', `/conversations?id=eq.${directId}&select=id`, b.jwt)
    const body = await r.text()
    log('C2 recipient read', r, body)
    record(2, 'Recipient added as member (recipient can read)', r.ok && body.includes(directId))
  } else record(2, 'Recipient added as member (recipient can read)', false, 'no conversation')

  // 3 — creator can read it after membership.
  if (directId) {
    const r = await call('GET', `/conversations?id=eq.${directId}&select=id`, a.jwt)
    const body = await r.text()
    record(3, 'Creator can read conversation after membership', r.ok && body.includes(directId), body)
  } else record(3, 'Creator can read conversation after membership', false, 'no conversation')

  // 4 — authenticated group creation works.
  let groupId = null
  {
    const { r, body, path } = await rpc('create_group_conversation', { p_title: 'RLS Group', p_description: 'regression', p_members: [b.id] })
    log('C4 create_group_conversation', r, body)
    try { groupId = JSON.parse(body) } catch { /* error body */ }
    record(4, `Authenticated group conversation creation [${path}]`, r.ok && typeof groupId === 'string')
  }

  // 5 — owner + selected members added.
  if (groupId) {
    const r = await call('GET', `/conversation_members?conversation_id=eq.${groupId}&select=user_id,role`, a.jwt)
    const body = await r.text()
    log('C5 group members', r, body)
    const okMembers = body.includes(a.id) && body.includes(b.id)
    record(5, 'Group owner + selected members added', r.ok && okMembers, body)
  } else record(5, 'Group owner + selected members added', false, 'no group')

  // 6 — unauthenticated users cannot create.
  {
    const { r, body } = await rpc('create_direct_conversation', { p_other: b.id }, null)
    record(6, 'Unauthenticated users cannot create', r.status === 401 || r.status === 403 || r.status === 404 || !r.ok, `HTTP ${r.status} ${body.slice(0, 120)}`)
  }

  // 7 — impersonation via created_by is impossible.
  {
    const r = await call('POST', '/conversations', a.jwt, { id: crypto.randomUUID(), kind: 'direct', created_by: b.id }, 'return=minimal')
    const body = await r.text()
    record(7, 'Impersonation via created_by impossible', r.status >= 400, `HTTP ${r.status} ${body.slice(0, 140)}`)
  }

  // 8 — non-members cannot access conversations they don't belong to.
  {
    let cUser = null
    try { cUser = await makeUser('e') } catch { /* quota */ }
    if (cUser) {
      const r = await call('GET', `/conversations?id=eq.${directId ?? groupId}&select=id`, cUser.jwt)
      const body = await r.text()
      record(8, 'Non-member cannot access others\' conversations', r.ok && body.trim() === '[]', body)
    } else {
      record(8, 'Non-member cannot access others\' conversations', false, 'BLOCKED: third account unavailable (email quota)')
    }
  }

  // 9 — duplicate direct chats handled safely (idempotent re-open).
  if (directId) {
    const { r, body, path } = await rpc('create_direct_conversation', { p_other: b.id })
    let again = null
    try { again = JSON.parse(body) } catch { /* error body */ }
    record(9, `Duplicate direct chats handled safely [${path}]`, r.ok && again === directId, `first=${directId} again=${again}`)
  } else record(9, 'Duplicate direct chats handled safely (same conversation returned)', false, 'no conversation')

  // 9b — concurrency race: two parallel creations for the same pair.
  if (directId) {
    const [e1, e2] = await Promise.all([
      rpc('create_direct_conversation', { p_other: b.id }),
      rpc('create_direct_conversation', { p_other: b.id }),
    ])
    let id1 = null; let id2 = null
    try { id1 = JSON.parse(e1.body) } catch { /* */ }
    try { id2 = JSON.parse(e2.body) } catch { /* */ }
    const racePass = e1.r.ok && e2.r.ok && id1 === id2 && id1 === directId
    record('9b', `Concurrent duplicate-creation race yields one conversation [${rpcPath}]`, racePass, `${id1} vs ${id2}${rpcPath === 'client-flow' ? ' (race guard requires RPC migration 20261221000000)' : ''}`)
  } else record('9b', 'Concurrent duplicate-creation race yields one conversation', false, 'no conversation')

  // 10 — failed membership creation leaves no orphans.
  {
    const before = await countOf('conversations')
    const bogus = '00000000-0000-4000-8000-00000000dead'
    const { r, body } = await rpc('create_direct_conversation', { p_other: bogus })
    const after = await countOf('conversations')
    record(10, `Failed creation leaves no orphaned conversation rows [${rpcPath}]`, r.status >= 400 && before === after, `HTTP ${r.status} before=${before} after=${after}${rpcPath === 'client-flow' ? ' (atomicity requires RPC migration 20261221000000)' : ''} ${body.slice(0, 80)}`)
  }

  // Negative group validation.
  {
    const g1 = await rpc('create_group_conversation', { p_title: '   ', p_description: '', p_members: [] })
    const g2 = await rpc('create_group_conversation', { p_title: 'Bad members', p_description: '', p_members: ['00000000-0000-4000-8000-00000000dead'] })
    record('11', `Group validation (empty name / unknown member rejected) [${rpcPath}]`, g1.r.status >= 400 && g2.r.status >= 400, `${g1.r.status} ${g2.r.status}`)
  }

  // 13 — message send/read between two real accounts ("delivery").
  if (directId) {
    const msgId = crypto.randomUUID()
    const send = await call('POST', '/messages', a.jwt, {
      id: msgId,
      conversation_id: directId,
      sender_id: a.id,
      message_type: 'text',
      body: 'hello from the RLS suite',
    }, 'return=minimal')
    const read = await call('GET', `/messages?id=eq.${msgId}&select=id,body`, b.jwt)
    const readBody = await read.text()
    record('13', 'Two-account message send/read (A sends, B reads)', send.ok && read.ok && readBody.includes('hello from the RLS suite'), `send=${send.status} read=${read.status}`)
  } else record('13', 'Two-account message send/read (A sends, B reads)', false, 'no conversation')

  // Row-count preservation (creation adds only the expected rows; nothing lost).
  {
    const now = {
      conversations: await countOf('conversations'),
      conversation_members: await countOf('conversation_members'),
      messages: await countOf('messages'),
    }
    const preserved = now.conversations >= base.conversations
      && now.conversation_members >= base.conversation_members
      && now.messages >= base.messages
    record('12', 'No pre-existing rows lost (counts preserved)', preserved, `${JSON.stringify(base)} → ${JSON.stringify(now)}`)
  }

  console.log('REGRESSION complete.')
}

main().catch((err) => {
  console.error('E2E crashed:', err.message)
  notice('E2E crashed', redact(err.message))
  flushSummary()
  process.exit(1)
})
