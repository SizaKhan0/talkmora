import { useRef, useState } from 'react'
import { Paperclip, Send, Smile, Mic, Square } from 'lucide-react'
import { cn } from '../../lib/utils'
import { IconButton } from '../ui/IconButton'

interface MessageComposerProps {
  placeholder?: string
  onSend: (text: string) => void
  /** Called when the user records a demo voice message. */
  onVoiceNote?: () => void
  /** Called when the user attaches a file (demo notice). */
  onAttach?: () => void
}

export function MessageComposer({ placeholder = 'Write a message…', onSend, onVoiceNote, onAttach }: MessageComposerProps) {
  const [text, setText] = useState('')
  const [recording, setRecording] = useState(false)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  function submit() {
    const trimmed = text.trim()
    if (!trimmed) return
    onSend(trimmed)
    setText('')
    inputRef.current?.focus()
  }

  function toggleRecording() {
    if (recording) {
      setRecording(false)
      onVoiceNote?.()
    } else {
      setRecording(true)
    }
  }

  return (
    <div className="border-t border-line bg-surface px-4 py-3 sm:px-5">
      {recording ? (
        <div className="mb-2 flex items-center gap-2.5 rounded-xl border border-danger/30 bg-danger/[0.07] px-3 py-2 animate-fade-in">
          <span className="flex h-2 w-2 animate-pulse-soft rounded-full bg-danger" aria-hidden />
          <p className="flex-1 text-xs text-ink-secondary">
            Recording demo voice message… <span className="text-ink-muted">(no audio is captured in this preview)</span>
          </p>
          <IconButton label="Stop recording" icon={<Square className="h-3.5 w-3.5" />} size="sm" variant="outline" onClick={toggleRecording} />
        </div>
      ) : null}

      <div className="flex items-end gap-2">
        <IconButton label="Attach file" icon={<Paperclip className="h-[18px] w-[18px]" />} onClick={onAttach} />

        <div className="relative flex-1">
          <textarea
            ref={inputRef}
            value={text}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault()
                submit()
              }
            }}
            rows={1}
            aria-label="Message"
            placeholder={placeholder}
            className={cn(
              'max-h-32 min-h-[44px] w-full resize-none rounded-2xl border border-line bg-sunken px-4 py-3 pr-11 text-sm text-ink placeholder:text-ink-muted',
              'transition-colors duration-200 tm-focus focus:border-primary/60',
            )}
          />
          <IconButton
            label="Add emoji"
            icon={<Smile className="h-[18px] w-[18px]" />}
            size="sm"
            className="absolute bottom-1.5 right-2"
            onClick={onAttach}
          />
        </div>

        {text.trim() ? (
          <IconButton label="Send message" icon={<Send className="h-[18px] w-[18px]" />} variant="primary" onClick={submit} />
        ) : (
          <IconButton
            label={recording ? 'Stop recording' : 'Record voice message'}
            icon={<Mic className="h-[18px] w-[18px]" />}
            variant={recording ? 'primary' : 'outline'}
            onClick={toggleRecording}
          />
        )}
      </div>
    </div>
  )
}
