/* TalkMora Bengali ASR experiment.
 * Based on the Shruti browser worker by Udgam Labs (Apache-2.0).
 * The Cactus needle WebAssembly runtime is Apache-2.0.
 * Modified for TalkMora: pinned remote engine assets, verified SHA-256 before execution/use.
 */
'use strict'

const ENGINE_BASE = 'https://cdn.jsdelivr.net/gh/udgamlabs/shruti@93e843aeb032026fd3d3614c8624e64feb164dbf/examples/browser/needle/'
const ENGINE_JS_URL = ENGINE_BASE + 'needle.js'
const ENGINE_WASM_URL = ENGINE_BASE + 'needle.wasm'
const MODEL_URL = 'https://huggingface.co/udgamlabs/shruti-bengali/resolve/main/shruti-bengali.cact'
const ENGINE_JS_SHA256 = 'a675c66f506a1b6f922d852c0cc0b82a843ce9d0fab6a80a408106f516df126f'
const ENGINE_WASM_SHA256 = 'a6f87da3e7a9e83c13982979f115cf0afa4b1a63641e58f31aa87dec8afd13d2'
const MODEL_SHA256 = '0a423c25f534e2099b43bc4e826018978c44a9f523cea19125686883a2a7c572'
const MODEL_BYTES = 29742459
const CACHE_NAME = 'talkmora-shruti-bengali-v1'
const MIMETYPE = 'application/octet-stream'

let engine = null
let initialized = false

function send(message) {
  self.postMessage(message)
}

async function sha256Hex(bytes) {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))
  return Array.from(digest, (value) => value.toString(16).padStart(2, '0')).join('')
}

async function fetchVerified(url, expectedHash, expectedBytes, stage) {
  let cache = null
  try {
    if ('caches' in self) cache = await self.caches.open(CACHE_NAME)
  } catch {
    // Storage may be disabled; the verified assets can still be used for this session.
  }
  const cached = cache ? await cache.match(url) : null
  if (cached) {
    const cachedBytes = await cached.arrayBuffer()
    if (await sha256Hex(cachedBytes) === expectedHash) {
      send({ type: 'progress', stage, loaded: expectedBytes || cachedBytes.byteLength, total: expectedBytes || cachedBytes.byteLength, cached: true })
      return new Uint8Array(cachedBytes)
    }
    if (cache) await cache.delete(url)
  }

  const response = await fetch(url, { mode: 'cors', credentials: 'omit' })
  if (!response.ok || !response.body) throw new Error(stage + ' download failed (HTTP ' + response.status + ').')
  const total = Number(response.headers.get('content-length')) || expectedBytes || 0
  const reader = response.body.getReader()
  const chunks = []
  let loaded = 0
  while (true) {
    const part = await reader.read()
    if (part.done) break
    chunks.push(part.value)
    loaded += part.value.byteLength
    send({ type: 'progress', stage, loaded, total: Math.max(total, loaded), cached: false })
  }
  const bytes = new Uint8Array(loaded)
  let offset = 0
  for (const chunk of chunks) {
    bytes.set(chunk, offset)
    offset += chunk.byteLength
  }
  const actualHash = await sha256Hex(bytes)
  if (actualHash !== expectedHash) throw new Error(stage + ' integrity check failed. The downloaded file did not match its published SHA-256.')
  if (expectedBytes && bytes.byteLength !== expectedBytes) throw new Error(stage + ' size check failed.')
  try {
    if (cache) await cache.put(url, new Response(bytes, { headers: { 'content-type': MIMETYPE } }))
  } catch {
    // Private browsing or storage pressure: use the verified bytes for this session.
  }
  return bytes
}

async function startEngine() {
  if (typeof WebAssembly !== 'object') throw new Error('This browser does not support WebAssembly.')
  if (!crypto?.subtle) throw new Error('Secure SHA-256 verification is unavailable. Open TalkMora over HTTPS.')
  const scriptBytes = await fetchVerified(ENGINE_JS_URL, ENGINE_JS_SHA256, 0, 'Speech engine JavaScript')
  const scriptUrl = URL.createObjectURL(new Blob([scriptBytes], { type: 'text/javascript' }))
  try {
    importScripts(scriptUrl)
  } finally {
    URL.revokeObjectURL(scriptUrl)
  }
  const wasmBytes = await fetchVerified(ENGINE_WASM_URL, ENGINE_WASM_SHA256, 0, 'Speech engine WebAssembly')
  const modelBytes = await fetchVerified(MODEL_URL, MODEL_SHA256, MODEL_BYTES, 'Bengali speech model')
  engine = await createNeedle({
    wasmBinary: wasmBytes.buffer,
    print: function () {},
    printErr: function () {},
  })
  const modelPtr = engine._malloc(modelBytes.byteLength)
  if (!modelPtr) throw new Error('Not enough memory to load the Bengali speech model.')
  try {
    engine.HEAPU8.set(modelBytes, modelPtr)
    const result = engine._needle_load(modelPtr, BigInt(modelBytes.byteLength))
    if (result < 0) {
      const message = engine.UTF8ToString(engine._needle_last_error()) || 'The speech model could not be loaded.'
      throw new Error(message)
    }
    if (!(engine._needle_models() & 2)) throw new Error('The downloaded file does not contain a speech recognition model.')
  } finally {
    engine._free(modelPtr)
  }
  initialized = true
}

function transcribe(pcm, id) {
  if (!initialized || !engine) throw new Error('Load the Bengali speech model first.')
  const seconds = pcm.length / 16000
  const inputPtr = engine._malloc(pcm.byteLength)
  const outputCapacity = Math.max(65536, Math.ceil(seconds) * 4096 + 16384)
  const outputPtr = engine._malloc(outputCapacity)
  if (!inputPtr || !outputPtr) {
    if (inputPtr) engine._free(inputPtr)
    if (outputPtr) engine._free(outputPtr)
    throw new Error('Not enough memory to transcribe this audio.')
  }
  try {
    engine.HEAPU8.set(new Uint8Array(pcm.buffer, pcm.byteOffset, pcm.byteLength), inputPtr)
    const startedAt = performance.now()
    const written = engine._needle_transcribe(inputPtr, pcm.length, 0, 0, 0, outputPtr, outputCapacity)
    const elapsedMs = performance.now() - startedAt
    if (written < 0) {
      const message = engine.UTF8ToString(engine._needle_last_error()) || 'Speech recognition failed.'
      throw new Error(message)
    }
    const result = JSON.parse(engine.UTF8ToString(outputPtr))
    send({ type: 'result', id, text: result.text || '', language: result.language || 'bn', seconds, elapsedMs })
  } finally {
    engine._free(inputPtr)
    engine._free(outputPtr)
  }
}

self.onmessage = async function (event) {
  const message = event.data || {}
  try {
    if (message.type === 'init') {
      if (!initialized) await startEngine()
      send({ type: 'ready' })
    } else if (message.type === 'transcribe') {
      transcribe(message.pcm, message.id)
    }
  } catch (error) {
    send({ type: 'error', id: message.id, stage: message.type, message: String(error?.message || error) })
  }
}
