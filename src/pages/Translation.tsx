import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { ArrowLeftRight, Check, Copy, Eraser, FileAudio, Languages, LoaderCircle, Upload, Volume2 } from 'lucide-react'
import { translationHistory as demoHistory } from '../lib/demo-data'
import { languageByCode, languageLabel } from '../lib/languages'
import { DEMO_SAMPLE_PHRASES, demoTranslate } from '../lib/demo-translations'
import { copyToClipboard } from '../lib/utils'
import { LanguageSelect } from '../components/LanguageSelect'
import { PageFrame } from '../components/PageFrame'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { IconButton } from '../components/ui/IconButton'
import { NoticeBanner } from '../components/ui/NoticeBanner'
import { showToast } from '../components/ui/Toast'

interface BengaliSpeechWorkerMessage {
  type: 'progress' | 'ready' | 'result' | 'error'
  stage?: string
  loaded?: number
  total?: number
  cached?: boolean
  id?: number
  text?: string
  seconds?: number
  elapsedMs?: number
  message?: string
}

function BengaliSpeechToText({ onUseTranscript }: { onUseTranscript: (value: string) => void }) {
  const workerRef = useRef<Worker | null>(null)
  const nextRequestId = useRef(1)
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'failed'>('idle')
  const [stage, setStage] = useState('')
  const [progress, setProgress] = useState(0)
  const [file, setFile] = useState<File | null>(null)
  const [transcript, setTranscript] = useState('')
  const [busy, setBusy] = useState(false)
  const [meta, setMeta] = useState('')

  useEffect(() => () => workerRef.current?.terminate(), [])

  function cancelLoading() {
    workerRef.current?.terminate()
    workerRef.current = null
    setStatus('idle')
    setProgress(0)
    setStage('Loading cancelled. Fully verified assets may remain cached.')
  }

  async function removeDownloadedModel() {
    workerRef.current?.terminate()
    workerRef.current = null
    try {
      if ('caches' in window) await window.caches.delete('talkmora-shruti-bengali-v1')
    } catch {
      showToast('Could not clear model cache', 'Your browser did not allow cached speech assets to be removed.')
      return
    }
    setStatus('idle')
    setProgress(0)
    setStage('Downloaded speech assets removed from this browser.')
  }

  function loadModel() {
    if (workerRef.current) workerRef.current.terminate()
    setStatus('loading')
    setProgress(0)
    setStage('Starting secure speech engine…')
    setMeta('')
    const workerUrl = `${import.meta.env.BASE_URL}workers/shruti-bengali-worker.js`
    const worker = new Worker(workerUrl)
    workerRef.current = worker
    worker.onmessage = (event: MessageEvent<BengaliSpeechWorkerMessage>) => {
      const message = event.data
      if (message.type === 'progress') {
        setStage(message.stage || 'Downloading speech assets…')
        setProgress(message.total ? Math.min(100, Math.round((message.loaded || 0) / message.total * 100)) : 0)
      } else if (message.type === 'ready') {
        setStatus('ready')
        setProgress(100)
        setStage('Bengali speech model is ready on this device.')
        showToast('Speech recognition ready', 'The verified model is loaded. Audio is processed locally.')
      } else if (message.type === 'result') {
        setTranscript(message.text || '')
        setMeta(`${(message.seconds || 0).toFixed(1)} seconds of audio · ${((message.elapsedMs || 0) / 1000).toFixed(2)} seconds processing`)
        setBusy(false)
      } else if (message.type === 'error') {
        setBusy(false)
        setStatus('failed')
        setStage(message.message || 'Speech recognition could not start.')
        showToast('Speech recognition unavailable', message.message || 'Please try again.')
      }
    }
    worker.onerror = () => {
      setBusy(false)
      setStatus('failed')
      setStage('The speech worker failed to start. Check the browser console or try another browser.')
      showToast('Speech recognition unavailable', 'The speech worker could not start.')
    }
    worker.postMessage({ type: 'init' })
  }

  function chooseAudio(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.currentTarget.files?.[0] || null
    event.currentTarget.value = ''
    if (!selected) return
    if (!selected.type.startsWith('audio/')) {
      showToast('Unsupported file', 'Choose an audio file such as WAV, MP3, M4A, OGG or WebM.')
      return
    }
    if (selected.size > 50 * 1024 * 1024) {
      showToast('Audio file is too large', 'Choose an audio file smaller than 50 MB.')
      return
    }
    setFile(selected)
    setTranscript('')
    setMeta('')
  }

  async function transcribeAudio() {
    if (!file || !workerRef.current || status !== 'ready' || busy) return
    setBusy(true)
    setTranscript('')
    setMeta('Preparing audio locally…')
    try {
      if (!window.OfflineAudioContext) throw new Error('This browser cannot resample audio for local transcription.')
      const decoder = new OfflineAudioContext(1, 1, 16000)
      const decoded = await decoder.decodeAudioData(await file.arrayBuffer())
      if (!decoded.length) throw new Error('The selected audio file is empty.')
      const pcm = new Float32Array(decoded.length)
      for (let channel = 0; channel < decoded.numberOfChannels; channel++) {
        const samples = decoded.getChannelData(channel)
        for (let index = 0; index < samples.length; index++) pcm[index] += samples[index] / decoded.numberOfChannels
      }
      if (pcm.length < 4800) throw new Error('The recording is too short. Please choose at least 0.3 seconds of audio.')
      const id = nextRequestId.current++
      workerRef.current.postMessage({ type: 'transcribe', id, pcm }, [pcm.buffer])
      setMeta('Transcribing on this device…')
    } catch (error) {
      setBusy(false)
      setMeta('')
      showToast('Could not read audio', error instanceof Error ? error.message : 'Try another audio file.')
    }
  }

  return (
    <section className="rounded-2xl border border-line bg-surface p-4 md:p-5 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <FileAudio className="h-4 w-4 text-accent-strong" />
            <h2 className="text-sm font-semibold text-ink">Bangla speech recognition</h2>
            <Badge tone="demo">Experimental</Badge>
          </div>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-ink-secondary">
            Convert a Bengali or Bengali-English voice recording into editable text on this device. Audio is not uploaded.
          </p>
        </div>
        {status === 'loading' ? (
          <Button size="sm" variant="ghost" onClick={cancelLoading}>Cancel</Button>
        ) : status === 'ready' ? (
          <div className="flex items-center gap-2">
            <Badge tone="success">Model ready</Badge>
            <Button size="sm" variant="ghost" onClick={removeDownloadedModel}>Remove model</Button>
          </div>
        ) : (
          <Button size="sm" onClick={loadModel} icon={<Upload className="h-3.5 w-3.5" />}>Load speech model</Button>
        )}
      </div>

      {status === 'loading' ? (
        <div className="space-y-1.5">
          <div className="flex justify-between gap-2 text-[11px] text-ink-muted"><span>{stage}</span><span>{progress}%</span></div>
          <progress className="h-1.5 w-full accent-primary" max={100} value={progress} />
        </div>
      ) : null}
      {status === 'failed' ? <p role="alert" className="text-xs text-accent-strong">{stage}</p> : null}

      <div className="flex flex-wrap items-center gap-2">
        <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border border-line px-4 text-xs font-medium text-ink hover:border-accent/60">
          <FileAudio className="h-3.5 w-3.5" />
          Choose audio
          <input className="sr-only" type="file" accept="audio/*,.wav,.mp3,.m4a,.ogg,.opus,.webm,.flac" onChange={chooseAudio} />
        </label>
        <Button size="sm" variant="secondary" onClick={transcribeAudio} disabled={!file || status !== 'ready' || busy} icon={busy ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <FileAudio className="h-3.5 w-3.5" />}>
          {busy ? 'Transcribing…' : 'Transcribe audio'}
        </Button>
        {file ? <span className="max-w-full truncate text-[11px] text-ink-muted">{file.name}</span> : null}
      </div>

      {meta ? <p className="text-[11px] text-ink-muted">{meta}</p> : null}
      {transcript ? (
        <div className="space-y-2">
          <label className="block text-xs font-medium text-ink-secondary" htmlFor="bengali-asr-transcript">Editable transcript</label>
          <textarea id="bengali-asr-transcript" value={transcript} onChange={(event) => setTranscript(event.target.value)} rows={3} className="tm-input resize-y leading-relaxed" />
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={() => onUseTranscript(transcript)}>Use in translation</Button>
            <Button size="sm" variant="ghost" onClick={() => setTranscript('')}>Clear transcript</Button>
          </div>
        </div>
      ) : null}
      <p className="text-[10px] leading-relaxed text-ink-muted">
        First load downloads the model (about 30 MB) and verified WebAssembly engine files. After caching, it can work offline. Experimental accuracy; review the transcript before using it.
      </p>
    </section>
  )
}

export function Translation() {
  const [from, setFrom] = useState('bn')
  const [to, setTo] = useState('en')
  const [text, setText] = useState('ভেন্যু কনফার্ম হয়ে গেছে!')
  const [copied, setCopied] = useState(false)

  const result = demoTranslate(text, to)

  function swapLanguages() {
    setFrom(to)
    setTo(from)
  }

  async function copyResult() {
    if (result.text && (await copyToClipboard(result.text))) {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    }
  }

  return (
    <PageFrame
      title="Translation"
      description="Translate text between Bangla, English, Arabic, Hindi, Spanish, French, Chinese, Japanese and 16 more languages."
    >
      <div className="space-y-5">
        <NoticeBanner tone="demo" title="Translation is still in demo mode">
          The current result panel uses a small preset phrasebook. Speech recognition below is a separate experimental feature and does not provide machine translation.
        </NoticeBanner>

        <BengaliSpeechToText onUseTranscript={(value) => { setFrom('bn'); setText(value) }} />

        {/* Language pair */}
        <div className="flex flex-wrap items-end gap-2">
          <LanguageSelect value={from} onChange={setFrom} exclude={to} className="min-w-[160px] flex-1" />
          <IconButton
            label="Swap languages"
            icon={<ArrowLeftRight className="h-4 w-4" />}
            variant="outline"
            onClick={swapLanguages}
            className="mb-0.5"
          />
          <LanguageSelect value={to} onChange={setTo} exclude={from} className="min-w-[160px] flex-1" />
        </div>

        {/* Input / output */}
        <div className="overflow-hidden rounded-2xl border border-line">
          <div className="grid lg:grid-cols-2 lg:divide-x lg:divide-line">
            <div className="p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  {languageByCode(from)?.flag} {languageLabel(from)}
                </span>
                <div className="flex items-center gap-1">
                  <IconButton
                    label="Clear"
                    icon={<Eraser className="h-4 w-4" />}
                    size="sm"
                    onClick={() => setText('')}
                  />
                  <IconButton
                    label="Listen (preview)"
                    icon={<Volume2 className="h-4 w-4" />}
                    size="sm"
                    onClick={() =>
                      showToast(
                        'Speech playback is a preview',
                        'Text-to-speech arrives with the speech models batch — no audio is generated yet.',
                      )
                    }
                  />
                </div>
              </div>
              <textarea
                value={text}
                onChange={(event) => setText(event.target.value)}
                rows={5}
                aria-label="Text to translate"
                placeholder="Type or paste text to translate..."
                className="tm-input resize-none border border-transparent leading-relaxed"
              />
              <div className="mt-2 flex items-center justify-between">
                <span className="text-[11px] text-ink-muted">{text.length} characters</span>
                <Button
                  size="sm"
                  icon={<Languages className="h-3.5 w-3.5" />}
                  disabled={!text.trim()}
                  onClick={() => showToast(
                    'Demo translation shown',
                    'The result panel only shows preset phrasebook translations, clearly labelled as demo output.',
                  )}
                >
                  Translate
                </Button>
              </div>
            </div>

            <div className="bg-raised/50 p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  {languageByCode(to)?.flag} {languageLabel(to)}
                </span>
                <div className="flex items-center gap-1">
                  <IconButton
                    label={copied ? 'Copied' : 'Copy translation'}
                    icon={copied ? <Check className="h-4 w-4 text-accent-strong" /> : <Copy className="h-4 w-4" />}
                    size="sm"
                    onClick={copyResult}
                    disabled={!result.text}
                  />
                  <IconButton
                    label="Listen (preview)"
                    icon={<Volume2 className="h-4 w-4" />}
                    size="sm"
                    onClick={() =>
                      showToast(
                        'Speech playback is a preview',
                        'Text-to-speech arrives with the speech models batch — no audio is generated yet.',
                      )
                    }
                  />
                </div>
              </div>

              <div className="min-h-[124px] rounded-xl border border-dashed border-line px-4 py-3">
                {result.text ? (
                  <div className="animate-fade-in">
                    <Badge tone="demo">Demo translation</Badge>
                    <p className="mt-2.5 text-sm leading-relaxed text-ink">{result.text}</p>
                  </div>
                ) : (
                  <div className="flex h-full flex-col items-center justify-center py-4 text-center">
                    <Languages className="h-7 w-7 text-ink-muted/50" />
                    <p className="mt-2 text-xs font-medium text-ink-secondary">No demo translation available</p>
                    <p className="mt-1 max-w-[260px] text-[11px] leading-relaxed text-ink-muted">
                      This build only translates preset phrases. Try a sample below — real translation arrives when a provider is connected.
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-ink-muted">Try:</span>
                {DEMO_SAMPLE_PHRASES.slice(0, 4).map((phrase) => (
                  <button
                    key={phrase}
                    type="button"
                    onClick={() => setText(phrase)}
                    className="tm-focus rounded-full border border-line px-2.5 py-1 text-[11px] text-ink-secondary transition-colors hover:border-primary/50 hover:text-primary"
                  >
                    {phrase}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* History */}
        <div>
          <h2 className="mb-2 text-sm font-semibold text-ink">Recent translations</h2>
          <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line">
            {demoHistory.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => {
                    setFrom(item.from)
                    setTo(item.to)
                    setText(item.input)
                  }}
                  className="tm-focus flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-ink/[0.03]"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-ink">{item.input}</p>
                    <p className="mt-0.5 truncate text-xs text-ink-muted">{item.output}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-[10px] text-ink-muted">
                      {languageByCode(item.from)?.flag} → {languageByCode(item.to)?.flag}{' '}
                      {languageLabel(item.to)}
                    </p>
                    <p className="mt-0.5 text-[10px] text-ink-muted">{item.time}</p>
                  </div>
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[11px] text-ink-muted">
            History is sample data in this preview — real history syncs once the translation service connects.
          </p>
        </div>
      </div>
    </PageFrame>
  )
}
