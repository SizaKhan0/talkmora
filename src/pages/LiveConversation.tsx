import { useEffect, useState } from 'react'
import {
  Captions,
  Maximize2,
  Mic,
  MicOff,
  MonitorUp,
  PhoneOff,
  Radio,
  Sparkles,
  Users,
  Video,
  VideoOff,
} from 'lucide-react'
import { liveCaptions, liveParticipants } from '../lib/demo-data'
import { useDemoNotice } from '../hooks/useDemoNotice'
import { cn } from '../lib/utils'
import { Avatar } from '../components/ui/Avatar'
import { Badge } from '../components/ui/Badge'
import { Card } from '../components/ui/Card'
import { IconButton } from '../components/ui/IconButton'
import { NoticeBanner } from '../components/ui/NoticeBanner'

export function LiveConversation() {
  const [micOn, setMicOn] = useState(true)
  const [cameraOn, setCameraOn] = useState(true)
  const [captionsOn, setCaptionsOn] = useState(true)
  const [elapsed, setElapsed] = useState(252) // 04:12 into the sample session
  const { notice, show, dismiss } = useDemoNotice()

  useEffect(() => {
    const timer = window.setInterval(() => setElapsed((value) => value + 1), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const minutes = String(Math.floor(elapsed / 60)).padStart(2, '0')
  const seconds = String(elapsed % 60).padStart(2, '0')

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight text-ink">Live Conversation</h1>
            <Badge tone="danger" dot>
              LIVE · preview
            </Badge>
          </div>
          <p className="mt-1 max-w-2xl text-sm text-ink-muted">
            Multilingual rooms where everyone speaks their own language — with live captions for all.
            This is the room interface; real-time audio/video (LiveKit) connects in a later batch.
          </p>
        </div>
      </div>

      <NoticeBanner tone="demo" title="Preview room — nothing is streamed in real time">
        The room below shows the planned Live Conversation experience with sample participants and
        captions. Microphone, camera and screen-share controls only change the interface state — no
        media leaves your browser.
      </NoticeBanner>

      {notice ? (
        <NoticeBanner tone="info" title={notice.title} onDismiss={dismiss}>
          {notice.body}
        </NoticeBanner>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        {/* Room stage */}
        <Card className="overflow-hidden">
          {/* Room header */}
          <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 text-white">
              <Radio className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-ink">Tokyo ↔ Dhaka Product Sync</p>
              <p className="flex items-center gap-1.5 text-[11px] text-ink-muted">
                <Users className="h-3 w-3" /> {liveParticipants.length} participants · English captions on ·
                sample room
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-danger/10 px-2 py-1 font-mono text-xs font-semibold text-danger">
                {minutes}:{seconds}
              </span>
              <IconButton
                label="Full screen (preview)"
                icon={<Maximize2 className="h-4 w-4" />}
                variant="outline"
                size="sm"
                onClick={() =>
                  show('Full screen is a preview', 'Room rendering and recording controls arrive with the LiveKit batch.')
                }
              />
            </div>
          </div>

          {/* Participant tiles */}
          <div className="grid grid-cols-2 gap-3 p-4 lg:grid-cols-2">
            {liveParticipants.map((participant) => (
              <div
                key={participant.id}
                className={cn(
                  'relative flex aspect-video flex-col items-center justify-center overflow-hidden rounded-2xl border bg-gradient-to-br from-slate-800 to-slate-900 transition-all duration-300',
                  participant.speaking
                    ? 'border-primary/70 shadow-[0_0_0_3px_rgba(99,102,241,0.35)]'
                    : 'border-white/10',
                )}
              >
                <div className="absolute inset-0 tm-noise opacity-30" aria-hidden />
                <Avatar name={participant.name} size="xl" />
                <p className="mt-3 text-sm font-semibold text-white">{participant.name}</p>
                <p className="text-[11px] text-white/60">Speaks {participant.lang}</p>

                {/* Language caption strip */}
                <div className="absolute inset-x-3 bottom-3 rounded-lg bg-black/40 px-2.5 py-1.5 backdrop-blur-sm">
                  <p className="truncate text-[10px] text-white/85">
                    {captionsOn ? liveCaptions.find((c) => c.speakerId === participant.id)?.translation ?? '…' : 'Captions off'}
                  </p>
                </div>

                {participant.speaking ? (
                  <span className="absolute right-3 top-3 flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
                  </span>
                ) : null}

                {!cameraOn && participant.id === 'me' ? (
                  <div className="absolute inset-0 flex items-center justify-center bg-slate-900/80">
                    <VideoOff className="h-8 w-8 text-white/50" />
                  </div>
                ) : null}
              </div>
            ))}
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-2.5 border-t border-line px-5 py-4">
            <IconButton
              label={micOn ? 'Mute microphone' : 'Unmute microphone'}
              icon={micOn ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
              variant={micOn ? 'outline' : 'danger'}
              onClick={() => setMicOn((value) => !value)}
            />
            <IconButton
              label={cameraOn ? 'Turn camera off' : 'Turn camera on'}
              icon={cameraOn ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
              variant={cameraOn ? 'outline' : 'danger'}
              onClick={() => setCameraOn((value) => !value)}
            />
            <IconButton
              label="Share screen (preview)"
              icon={<MonitorUp className="h-5 w-5" />}
              variant="outline"
              onClick={() =>
                show('Screen share is a preview', 'Screen sharing becomes available with the LiveKit integration.')
              }
            />
            <IconButton
              label={captionsOn ? 'Turn captions off' : 'Turn captions on'}
              icon={<Captions className="h-5 w-5" />}
              variant={captionsOn ? 'subtle' : 'outline'}
              onClick={() => setCaptionsOn((value) => !value)}
            />
            <IconButton
              label="Leave room (preview)"
              icon={<PhoneOff className="h-5 w-5" />}
              variant="danger"
              onClick={() =>
                show('Leave is disabled in the preview', 'No real room is running — nothing to leave yet. Rooms open up with the LiveKit batch.')
              }
            />
          </div>
        </Card>

        {/* Live captions panel */}
        <Card className="flex h-[560px] flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold text-ink">Live captions</h2>
              <p className="text-[11px] text-ink-muted">Every language, one conversation</p>
            </div>
            <Badge tone="demo">
              <Sparkles className="h-3 w-3" /> Sample feed
            </Badge>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {liveCaptions.map((line, index) => (
              <div
                key={line.id}
                className={cn(
                  'rounded-2xl border px-3.5 py-2.5 animate-fade-in',
                  line.speakerId === 'me'
                    ? 'border-primary/30 bg-primary/[0.07]'
                    : 'border-line bg-sunken/40',
                )}
                style={{ animationDelay: `${index * 70}ms` }}
              >
                <div className="flex items-center gap-2">
                  <Avatar name={line.speaker} size="xs" />
                  <p className="text-[11px] font-semibold text-ink">{line.speaker}</p>
                  <Badge tone="neutral" className="ml-auto text-[8px]">
                    {line.lang.toUpperCase()}
                  </Badge>
                </div>
                <p className="mt-1.5 text-xs text-ink-secondary">{line.text}</p>
                <p className="mt-1 border-t border-dashed border-line pt-1.5 text-[11px] text-ink-muted">
                  <span className="font-medium text-warning">Demo translation:</span> {line.translation}
                </p>
                <p className="mt-1 text-[9px] text-ink-muted">{line.time}</p>
              </div>
            ))}
          </div>

          <div className="border-t border-line px-5 py-3">
            <p className="text-[10px] leading-relaxed text-ink-muted">
              Captions in production will be generated live from each speaker’s audio and translated
              into your preferred language.
            </p>
          </div>
        </Card>
      </div>
    </div>
  )
}
