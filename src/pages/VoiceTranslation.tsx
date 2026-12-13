import { useEffect, useRef, useState } from 'react'
import { Mic, MicOff, Sparkles, Volume2, RotateCcw, Languages } from 'lucide-react'
import { voiceSessions, type DemoVoiceSession } from '../lib/demo-data'
import { languageLabel, languageByCode } from '../lib/languages'
import { useDemoNotice } from '../hooks/useDemoNotice'
import { cn } from '../lib/utils'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card, SectionCard } from '../components/ui/Card'
import { IconButton } from '../components/ui/IconButton'
import { NoticeBanner } from '../components/ui/NoticeBanner'
import { LanguageSelect } from '../components/LanguageSelect'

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

export function VoiceTranslation() {
  const [from, setFrom] = useState('bn')
  const [to, setTo] = useState('en')
  const [recording, setRecording] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [resultIndex, setResultIndex] = useState<number | null>(null)
  const [sessions, setSessions] = useState<DemoVoiceSession[]>(voiceSessions)
  const timerRef = useRef<number | null>(null)
  const { notice, show, dismiss } = useDemoNotice()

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
    // Simulate a captured phrase from the demo set — clearly labelled below.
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
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Voice Translation</h1>
          <p className="mt-1 max-w-2xl text-sm text-ink-muted">
            Speak in one language, read and hear another. The experience below is an interactive UI
            prototype — microphone capture and speech models arrive in a later batch.
          </p>
        </div>
        <Badge tone="demo" className="mt-1">
          <Sparkles className="h-3 w-3" /> Simulated recording
        </Badge>
      </div>

      <NoticeBanner tone="demo" title="Demo mode — no audio is captured or translated">
        The recorder simulates a session with sample phrases so you can review the full interaction
        design. Real speech-to-text and translation (open models via Hugging Face) connect in a future
        batch. <strong>No fake results are shown as if they were real.</strong>
      </NoticeBanner>

      {notice ? (
        <NoticeBanner tone="info" title={notice.title} onDismiss={dismiss}>
          {notice.body}
        </NoticeBanner>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recorder */}
        <Card className="relative overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-primary/[0.08] to-transparent" />
          <div className="relative flex flex-col items-center px-6 py-8">
            <div className="flex w-full flex-wrap items-end justify-center gap-3">
              <LanguageSelect label="I speak" value={from} onChange={setFrom} exclude={to} className="min-w-[150px] flex-1" />
              <LanguageSelect label="Translate to" value={to} onChange={setTo} exclude={from} className="min-w-[150px] flex-1" />
            </div>

            {/* Waveform */}
            <div className="mt-8 flex h-16 items-center justify-center gap-1" aria-hidden>
              {Array.from({ length: 32 }).map((_, index) => (
                <span
                  key={index}
                  className={cn(
                    'w-1 rounded-full transition-all duration-300',
                    recording ? 'animate-wave bg-primary' : 'bg-ink-muted/30',
                  )}
                  style={{
                    height: recording ? `${16 + ((index * 11) % 44)}px` : '8px',
                    animationDelay: `${index * 55}ms`,
                  }}
                />
              ))}
            </div>

            {/* Mic button */}
            <button
              type="button"
              onClick={recording ? stopRecording : startRecording}
              aria-label={recording ? 'Stop recording' : 'Start voice translation'}
              className={cn(
                'tm-focus group relative mt-8 flex h-24 w-24 items-center justify-center rounded-full transition-all duration-300',
                recording
                  ? 'bg-danger text-white shadow-[0_0_0_10px_rgba(244,63,94,0.15)] hover:bg-danger/90'
                  : 'tm-gradient-brand text-white shadow-glow hover:scale-105 active:scale-95',
              )}
            >
              {recording ? <MicOff className="h-9 w-9" /> : <Mic className="h-9 w-9" />}
              {recording ? (
                <span className="absolute inset-0 animate-ping rounded-full border-2 border-danger/40" aria-hidden />
              ) : null}
            </button>

            <p className="mt-4 text-sm font-medium text-ink">
              {recording ? (
                <>
                  Listening… {String(Math.floor(elapsed / 60)).padStart(2, '0')}:
                  {String(elapsed % 60).padStart(2, '0')}
                </>
              ) : result ? (
                'Session complete — sample output below'
              ) : (
                'Tap to start a demo session'
              )}
            </p>
            <p className="mt-1 text-[11px] text-ink-muted">
              {languageLabel(from)} → {languageLabel(to)}
            </p>
          </div>
        </Card>

        {/* Result */}
        <Card className="flex flex-col p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink">Live transcript & translation</h2>
            {result ? (
              <IconButton
                label="Run another demo session"
                icon={<RotateCcw className="h-4 w-4" />}
                size="sm"
                variant="outline"
                onClick={() => {
                  setResultIndex(null)
                  startRecording()
                }}
              />
            ) : null}
          </div>

          {result ? (
            <div className="mt-4 flex-1 space-y-4 animate-fade-up">
              <div className="rounded-2xl border border-line bg-sunken/50 p-4">
                <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                  <Languages className="h-3.5 w-3.5" />
                  Heard ({languageLabel(from)})
                </div>
                <p className="mt-2 text-sm leading-relaxed text-ink">{result.transcript}</p>
              </div>

              <div className="rounded-2xl border border-warning/30 bg-warning/[0.06] p-4">
                <div className="flex items-center justify-between">
                  <Badge tone="demo">Demo translation ({languageLabel(to)})</Badge>
                  <IconButton
                    label="Play translation (preview)"
                    icon={<Volume2 className="h-4 w-4" />}
                    size="sm"
                    onClick={() =>
                      show(
                        'Speech playback is a preview',
                        'Spoken playback will use open speech models once the Hugging Face integration is connected. Nothing is played in this build.',
                      )
                    }
                  />
                </div>
                <p className="mt-2 text-sm leading-relaxed text-ink">{result.translation}</p>
                <p className="mt-2 text-[10px] text-ink-muted">
                  Simulated output from preset phrases — not from live speech recognition.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-line px-6 py-12 text-center">
              <Mic className="h-10 w-10 text-ink-muted/40" />
              <p className="mt-4 text-sm font-medium text-ink-secondary">Waiting for a demo session</p>
              <p className="mt-1 max-w-xs text-xs leading-relaxed text-ink-muted">
                Start the recorder to preview how transcripts and translations will appear side by side.
              </p>
            </div>
          )}

          <Button
            variant="outline"
            className="mt-4 w-full"
            onClick={() =>
              show(
                'Real voice translation is coming soon',
                'This batch ships the interface only. Speech recognition, translation and playback are wired up when the Hugging Face integration lands — follow the build batches for updates.',
              )
            }
          >
            How will real voice translation work?
          </Button>
        </Card>
      </div>

      {/* Session history */}
      <SectionCard title="Recent voice sessions" subtitle="Sample sessions for the preview" flush>
        <ul className="divide-y divide-line/70">
          {sessions.slice(0, 5).map((session) => (
            <li key={session.id} className="flex items-start gap-4 px-5 py-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Mic className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-ink-muted">
                  <span>
                    {languageByCode(session.from)?.flag} {languageLabel(session.from)} →{' '}
                    {languageByCode(session.to)?.flag} {languageLabel(session.to)}
                  </span>
                  <span>·</span>
                  <span>{session.duration}</span>
                  <span>·</span>
                  <span>{session.time}</span>
                  <Badge tone="demo" className="text-[8px]">Demo</Badge>
                </div>
                <p className="mt-1 truncate text-sm text-ink">{session.transcript}</p>
                <p className="mt-0.5 truncate text-xs text-ink-muted">{session.translation}</p>
              </div>
            </li>
          ))}
        </ul>
      </SectionCard>
    </div>
  )
}
