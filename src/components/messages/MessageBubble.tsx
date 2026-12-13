import { useState } from 'react'
import { Check, CheckCheck, Image as ImageIcon, Languages, Play, Pause } from 'lucide-react'
import type { DemoMessage } from '../../lib/demo-data'
import { languageLabel } from '../../lib/languages'
import { cn } from '../../lib/utils'
import { Badge } from '../ui/Badge'

interface MessageBubbleProps {
  message: DemoMessage
  senderName: string
  /** Show translation immediately (auto-translate preference). */
  autoTranslate: boolean
  /** Whether to align as the current user's message. */
  isMine: boolean
  /** Whether to show the sender name (group chats). */
  showSender?: boolean
}

export function MessageBubble({
  message,
  senderName,
  autoTranslate,
  isMine,
  showSender,
}: MessageBubbleProps) {
  const [translationOpen, setTranslationOpen] = useState(autoTranslate)

  return (
    <div className={cn('flex w-full gap-2.5', isMine ? 'justify-end' : 'justify-start')}>
      {!isMine && showSender ? (
        <div className="flex w-8 shrink-0 items-end">
          <span className="sr-only">{senderName}</span>
        </div>
      ) : null}

      <div className={cn('max-w-[78%] space-y-1 sm:max-w-[68%]', isMine && 'items-end')}>
        {showSender && !isMine ? (
          <p className="pl-1 text-[11px] font-semibold text-ink-muted">{senderName}</p>
        ) : null}

        <div
          className={cn(
            'rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-soft',
            isMine
              ? 'rounded-br-md bg-primary text-primary-fg'
              : 'rounded-bl-md border border-line bg-surface text-ink',
          )}
        >
          {message.type === 'voice' ? (
            <VoiceMessageContent message={message} isMine={isMine} />
          ) : message.type === 'image' ? (
            <ImageMessageContent message={message} isMine={isMine} />
          ) : (
            <p className="whitespace-pre-wrap">{message.text}</p>
          )}
        </div>

        {/* Translation */}
        {message.translation && message.type === 'text' ? (
          <div className={cn('flex flex-col gap-1', isMine && 'items-end')}>
            <button
              type="button"
              onClick={() => setTranslationOpen((open) => !open)}
              className={cn(
                'tm-focus inline-flex items-center gap-1 rounded-lg px-1.5 py-0.5 text-[10px] font-semibold transition-colors',
                isMine
                  ? 'text-primary-fg/80 hover:bg-white/10'
                  : 'text-ink-muted hover:bg-ink/[0.06] hover:text-primary',
              )}
            >
              <Languages className="h-3 w-3" />
              {translationOpen ? 'Hide translation' : `Translate to ${languageLabel(message.translationLang ?? 'en')}`}
            </button>

            {translationOpen ? (
              <div
                className={cn(
                  'rounded-xl border border-dashed px-3 py-2 text-xs leading-relaxed animate-fade-in',
                  isMine
                    ? 'border-white/25 bg-white/10 text-primary-fg/90'
                    : 'border-warning/35 bg-warning/[0.07] text-ink-secondary',
                )}
              >
                <div className="mb-1 flex items-center gap-1.5">
                  <Badge tone="demo" className={cn('text-[9px]', isMine && 'bg-white/15 text-white ring-white/25')}>
                    Demo translation
                  </Badge>
                  <span className="text-[9px] text-ink-muted">
                    → {languageLabel(message.translationLang ?? 'en')}
                  </span>
                </div>
                <p>{message.translation}</p>
              </div>
            ) : null}
          </div>
        ) : null}

        {/* Meta */}
        <div className={cn('flex items-center gap-1.5 px-1 text-[10px] text-ink-muted', isMine && 'justify-end')}>
          <span>{message.time}</span>
          {isMine && message.status ? (
            message.status === 'read' ? (
              <CheckCheck className="h-3 w-3 text-primary" />
            ) : message.status === 'delivered' ? (
              <CheckCheck className="h-3 w-3" />
            ) : (
              <Check className="h-3 w-3" />
            )
          ) : null}
        </div>
      </div>
    </div>
  )
}

/* ── Voice message (demo playback) ────────────────────────────────────── */

function VoiceMessageContent({ message, isMine }: { message: DemoMessage; isMine: boolean }) {
  const [playing, setPlaying] = useState(false)

  return (
    <div className="flex items-center gap-2.5 py-0.5">
      <button
        type="button"
        aria-label={playing ? 'Pause voice message' : 'Play voice message'}
        onClick={() => setPlaying((value) => !value)}
        className={cn(
          'tm-focus flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-transform active:scale-95',
          isMine ? 'bg-white/20 text-white hover:bg-white/30' : 'bg-primary/15 text-primary hover:bg-primary/25',
        )}
      >
        {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="ml-0.5 h-3.5 w-3.5" />}
      </button>

      <div className="flex h-6 items-center gap-[3px]" aria-hidden>
        {Array.from({ length: 22 }).map((_, index) => (
          <span
            key={index}
            className={cn(
              'w-[3px] rounded-full',
              isMine ? 'bg-white/70' : 'bg-primary/40',
              playing && 'animate-wave',
            )}
            style={{
              height: `${8 + ((index * 7) % 16)}px`,
              animationDelay: `${index * 60}ms`,
            }}
          />
        ))}
      </div>

      <span className={cn('text-[10px] font-medium', isMine ? 'text-white/80' : 'text-ink-muted')}>
        {message.voiceDuration}
      </span>
    </div>
  )
}

/* ── Image message (sample placeholder) ───────────────────────────────── */

function ImageMessageContent({ message, isMine }: { message: DemoMessage; isMine: boolean }) {
  return (
    <div className="space-y-1.5">
      <div
        className={cn(
          'flex h-36 w-56 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400/80 to-indigo-500/80',
        )}
      >
        <ImageIcon className="h-8 w-8 text-white/80" />
      </div>
      <p className={cn('text-[11px]', isMine ? 'text-white/80' : 'text-ink-muted')}>
        {message.imageLabel ?? 'Shared image'} · sample media
      </p>
    </div>
  )
}
