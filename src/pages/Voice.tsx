import { useEffect, useRef, useState } from 'react'
import { Languages, Mic, MicOff, RotateCcw, Volume2 } from 'lucide-react'
import { voiceSessions, type DemoVoiceSession } from '../lib/demo-data'
import { languageByCode, languageLabel } from '../lib/languages'
import { cn } from '../lib/utils'
import { LanguageSelect } from '../components/LanguageSelect'
import { PageFrame } from '../components/PageFrame'
import { Badge } from '../components/ui/Badge'
import { IconButton } from '../components/ui/IconButton'
import { NoticeBanner } from '../components/ui/NoticeBanner'
import { showToast } from '../components/ui/Toast'

/** Sample results cycled by the simulated recorder. */
const SAMPLE_RESULTS = [
  {
    transcript: 'আজকের মিটিং কি তিনটায় শুরু হবে?',
    translation: 'Will today’s meeting start at three?',
  },
  {
    transcript: 'Where is the airport?',
    translation: '¿Dónde está el aeropuerto?',
  },
  {
    transcript: 'Thank you for your help.',
    translation: 'আপনার সাহায্যের জন্য ধন্যবাদ।',
  },
]

export function Voice() {
  const [from, setFrom] = useState('bn')
  const [to, setTo] = useState('en')
  const [recording, setRecording] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [resultIndex, setResultIndex] = useState<number | null>(null)
  const [sessions, setSessions] = useState<DemoVoiceSession[]>(voiceSessions)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    if (!recording) return undefined
    timerRef.current = window.setInterval(() => setElapsed((value) => value + 1), 1000)
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current)
    }
  }, [recording])

  function startRecording() {
    setRecording(true)
    setElapsed(0)
    setResultIndex(null)
  }

  function stopRecording() {
    setRecording(false)
    if (timerRef.current) window.clearInterval(timerRef.current)
    const next = resultIndex === null ? 0 : (resultIndex + 1) % SAMPLE_RESULTS.length
    setResultIndex(next)
    const sample = SAMPLE_RESULTS[next]
    setSessions((list) => [
      {
        id: `vs-${Date.now()}`,
        from,
        to,
        duration: `0:${String(Math.max(elapsed, 4)).padStart(2, '0')}`,
        time: 'Just now',
        transcript: sample.transcript,
        translation: sample.translation,
      },
      ...list,
    ])
  }

  const result = resultIndex === null ? null : SAMPLE_RESULTS[resultIndex]

  return (
    <PageFrame
      title="Voice"
      description="Speak in one language, read another. This is an interactive UI prototype — microphone capture and speech models arrive in a later batch."
    >
      <div className="space-y-5">
        <NoticeBanner tone="demo" title="Demo mode — no audio is captured or translated">
          The recorder simulates a session with preset phrases so you can review the full interaction.
          Nothing is recorded, and simulated output is clearly labelled.
        </NoticeBanner>

        {/* Recorder */}
        <div className="rounded-2xl border border-line px-6 py-8">
          <div className="flex flex-wrap items-end justify-center gap-2">
            <LanguageSelect value={from} onChange={setFrom} exclude={to} className="min-w-[150px] flex-1" />
            <LanguageSelect value={to} onChange={setTo} exclude={from} className="min-w-[150px] flex-1" />
          </div>

          <div className="mt-8 flex h-14 items-center justify-center gap-1" aria-hidden>
            {Array.from({ length: 28 }).map((_, index) => (
              <span
                key={index}
                className={cn(
                  'w-1 rounded-full transition-all duration-300',
                  recording ? 'animate-wave bg-accent' : 'bg-ink-muted/30',
                )}
                style={{
                  height: recording ? `${14 + ((index * 11) % 38)}px` : '8px',
                  animationDelay: `${index * 55}ms`,
                }}
              />
            ))}
          </div>

          <div className="mt-6 flex flex-col items-center">
            <button
              type="button"
              onClick={recording ? stopRecording : startRecording}
              aria-label={recording ? 'Stop recording' : 'Start voice translation'}
              className={cn(
                'tm-focus relative flex h-20 w-20 items-center justify-center rounded-full transition-all duration-200',
                recording
                  ? 'bg-accent text-navy hover:bg-accent/90'
                  : 'bg-primary text-primary-fg hover:bg-primary-strong hover:scale-105 active:scale-95',
              )}
            >
              {recording ? <MicOff className="h-8 w-8" /> : <Mic className="h-8 w-8" />}
              {recording ? (
                <span className="absolute inset-0 animate-ping rounded-full border-2 border-accent/40" aria-hidden />
              ) : null}
            </button>
            <p className="mt-4 text-sm font-medium text-ink">
              {recording
                ? `Listening… 0:${String(elapsed).padStart(2, '0')} (simulated)`
                : result
                  ? 'Session complete — sample output below'
                  : 'Tap to start a demo session'}
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              {languageLabel(from)} → {languageLabel(to)}
            </p>
          </div>
        </div>

        {/* Result */}
        {result ? (
          <div className="space-y-3 animate-fade-in">
            <div className="rounded-2xl border border-line px-4 py-3">
              <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                <Languages className="h-3.5 w-3.5" />
                Heard ({languageLabel(from)})
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-ink">{result.transcript}</p>
            </div>
            <div className="rounded-2xl border border-dashed border-warning/40 bg-warning/[0.05] px-4 py-3">
              <div className="flex items-center justify-between">
                <Badge tone="demo">Simulated translation ({languageLabel(to)})</Badge>
                <IconButton
                  label="Play translation (preview)"
                  icon={<Volume2 className="h-4 w-4" />}
                  size="sm"
                  onClick={() =>
                    showToast(
                      'Speech playback is a preview',
                      'Spoken playback will use open speech models once the speech integration is connected.',
                    )
                  }
                />
              </div>
              <p className="mt-2 text-sm leading-relaxed text-ink">{result.translation}</p>
              <p className="mt-1.5 text-[10px] text-ink-muted">
                Simulated output from preset phrases — not from live speech recognition.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setResultIndex(null)
                startRecording()
              }}
              className="tm-focus inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:border-primary/60 hover:text-primary"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Run another demo session
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-line px-6 py-10 text-center">
            <Mic className="h-9 w-9 text-ink-muted/50" />
            <p className="mt-3 text-sm font-medium text-ink-secondary">Waiting for a demo session</p>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-ink-muted">
              Start the recorder to preview how transcripts and translations will appear side by side.
            </p>
          </div>
        )}

        {/* Sessions */}
        <div>
          <h2 className="mb-2 text-sm font-semibold text-ink">Recent voice sessions</h2>
          <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line">
            {sessions.slice(0, 5).map((session) => (
              <li key={session.id} className="flex items-center gap-3 px-4 py-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
                  <Mic className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-ink-muted">
                    <span>
                      {languageByCode(session.from)?.flag} {languageLabel(session.from)} →{' '}
                      {languageByCode(session.to)?.flag} {languageLabel(session.to)}
                    </span>
                    <span>· {session.duration}</span>
                    <span>· {session.time}</span>
                    <Badge tone="demo" className="text-[8px]">Demo</Badge>
                  </div>
                  <p className="mt-0.5 truncate text-sm text-ink">{session.transcript}</p>
                  <p className="truncate text-xs text-ink-muted">{session.translation}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </PageFrame>
  )
}
