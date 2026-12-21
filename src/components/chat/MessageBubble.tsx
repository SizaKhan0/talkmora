import { useState } from 'react'
import { Check, CheckCheck, Download, FileText, Languages, Pause, Play } from 'lucide-react'
import type { ChatMessage } from '../../lib/chat-types'
import { cn } from '../../lib/utils'
import { Avatar } from '../ui/Avatar'

interface MessageBubbleProps {
  message: ChatMessage
  isMine: boolean
  senderName: string
  isGroup: boolean
  autoTranslate: boolean
}

export function MessageBubble({ message, isMine, senderName, isGroup, autoTranslate }: MessageBubbleProps) {
  const [translationOpen, setTranslationOpen] = useState(autoTranslate && Boolean(message.translation))

  return (
    <div className={cn('flex w-full items-end gap-2', isMine ? 'justify-end' : 'justify-start')}>
      {!isMine && isGroup ? <Avatar name={senderName} size="xs" className="mb-0.5" /> : null}

      <div className={cn('max-w-[76%] sm:max-w-[62%]', isMine && 'items-end')}>
        {!isMine && isGroup ? (
          <p className="mb-0.5 pl-1 text-[11px] font-semibold text-primary">{senderName}</p>
        ) : null}

        <div
          className={cn(
            'rounded-2xl px-3 py-2 shadow-soft',
            isMine
              ? 'rounded-tr-md bg-sent'
              : 'rounded-tl-md border border-line/70 bg-surface dark:border-transparent dark:bg-raised',
          )}
        >
          {message.type === 'voice' ? (
            <VoiceContent message={message} isMine={isMine} />
          ) : message.type === 'image' && message.mediaUrl ? (
            <a href={message.mediaUrl} target="_blank" rel="noreferrer" className="block">
              <img
                src={message.mediaUrl}
                alt={message.mediaName ?? 'Shared image'}
                loading="lazy"
                className="max-h-72 max-w-full rounded-xl object-contain"
              />
              {message.text ? <p className="mt-1 text-xs text-ink-secondary">{message.text}</p> : null}
            </a>
          ) : message.type === 'file' ? (
            <a
              href={message.mediaUrl ?? undefined}
              target="_blank"
              rel="noreferrer"
              download={message.mediaName ?? message.text}
              className={cn(
                'flex min-w-[180px] items-center gap-3 rounded-xl px-2 py-2',
                'text-ink transition-colors hover:bg-ink/[0.05]',
                !message.mediaUrl && 'pointer-events-none opacity-60',
              )}
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                <FileText className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1 truncate text-sm">{message.mediaName ?? message.text}</span>
              <Download className="h-4 w-4 shrink-0 text-ink-muted" />
            </a>
          ) : (
            <p className="whitespace-pre-wrap text-[14.5px] leading-relaxed text-ink">{message.text}</p>
          )}

          <div className={cn('mt-0.5 flex items-center gap-1 text-[10px] text-ink-muted', isMine ? 'justify-end' : 'justify-start')}>
            <span>{message.time}</span>
            {isMine && message.status ? (
              message.status === 'read' ? (
                <CheckCheck className="h-3.5 w-3.5 text-accent" aria-label="Read" />
              ) : message.status === 'delivered' ? (
                <CheckCheck className="h-3.5 w-3.5" aria-label="Delivered" />
              ) : (
                <Check className="h-3.5 w-3.5" aria-label="Sent" />
              )
            ) : null}
          </div>
        </div>

        {message.translation ? (
          <div className="mt-1">
            {translationOpen ? (
              <div className="rounded-xl border border-dashed border-line bg-surface/60 px-3 py-2 dark:bg-raised/60">
                <div className="flex items-center gap-1.5">
                  <Languages className="h-3 w-3 text-primary" />
                  <span className="text-[9px] font-semibold uppercase tracking-wider text-warning">
                    Demo translation
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-ink-secondary">{message.translation}</p>
              </div>
            ) : null}
            <button
              type="button"
              onClick={() => setTranslationOpen((open) => !open)}
              className={cn(
                'tm-focus mt-0.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium transition-colors',
                'text-ink-muted hover:bg-ink/[0.06] hover:text-primary',
              )}
            >
              <Languages className="h-3 w-3" />
              {translationOpen ? 'Hide translation' : 'See translation'}
            </button>
          </div>
        ) : null}
      </div>
    </div>
  )
}

function VoiceContent({ message, isMine }: { message: ChatMessage; isMine: boolean }) {
  const [playing, setPlaying] = useState(false)

  if (message.mediaUrl) {
    return (
      <div className="min-w-[220px] max-w-[min(70vw,360px)] py-1">
        <audio
          controls
          preload="metadata"
          src={message.mediaUrl}
          aria-label="Voice message"
          className="h-9 w-full"
        />
        <p className="mt-1 text-[10px] text-ink-muted">{message.mediaName ?? 'Voice message'}</p>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-2.5 py-0.5">
      <button
        type="button"
        aria-label={playing ? 'Pause voice message' : 'Play voice message'}
        onClick={() => setPlaying((value) => !value)}
        className={cn(
          'tm-focus flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-transform active:scale-95',
          isMine ? 'bg-primary/15 text-primary hover:bg-primary/25' : 'bg-primary-soft text-primary',
        )}
      >
        {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="ml-0.5 h-3.5 w-3.5" />}
      </button>
      <div className="flex h-6 items-center gap-[3px]" aria-hidden>
        {Array.from({ length: 18 }).map((_, index) => (
          <span
            key={index}
            className={cn('w-[3px] rounded-full bg-accent/60', playing && 'animate-wave')}
            style={{ height: `${8 + ((index * 7) % 14)}px`, animationDelay: `${index * 60}ms` }}
          />
        ))}
      </div>
      <span className="text-[10px] text-ink-muted">{message.voiceDuration}</span>
    </div>
  )
}
