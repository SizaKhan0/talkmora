import { useRef, useState, type ChangeEvent } from 'react'
import { showToast } from '../ui/Toast'
import { Mic, Paperclip, Send, Smile, Square } from 'lucide-react'
import { cn } from '../../lib/utils'
import { IconButton } from '../ui/IconButton'

interface ComposerProps {
  placeholder?: string
  onSend: (text: string) => void
  /** Called with a real audio recording after the user stops recording. */
  onVoiceMessage: (file: File) => void
  /** Called after the user selects a file. */
  onAttach: (file: File) => void
}

const SAMPLE_EMOJIS = ['😊', '👍', '🎉', '❤️', '🙏', '👋', '✨', '😄']
const ACCEPTED_ATTACHMENTS = [
  'image/jpeg,image/png,image/webp,image/gif',
  'audio/mpeg,audio/mp4,audio/ogg,audio/webm,audio/wav',
  'video/mp4,video/webm,application/pdf,text/plain',
].join(',')

export function Composer({ placeholder = 'Type a message...', onSend, onVoiceMessage, onAttach }: ComposerProps) {
  const [text, setText] = useState('')
  const [recording, setRecording] = useState(false)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const recorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<BlobPart[]>([])
  const recordingStartedAt = useRef<number>(0)

  function submit() {
    const trimmed = text.trim()
    if (!trimmed) return
    onSend(trimmed)
    setText('')
    inputRef.current?.focus()
  }

  function addEmoji() {
    const emoji = SAMPLE_EMOJIS[Math.floor(Math.random() * SAMPLE_EMOJIS.length)]
    setText((value) => value + emoji)
    inputRef.current?.focus()
  }

  async function toggleRecording() {
    if (recording) {
      recorderRef.current?.stop()
      return
    }

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      showToast('Voice recording unavailable', 'This browser does not support microphone recording.')
      return
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const preferredType = ['audio/webm;codecs=opus', 'audio/ogg;codecs=opus', 'audio/mp4']
        .find((type) => MediaRecorder.isTypeSupported(type))
      const recorder = preferredType
        ? new MediaRecorder(stream, { mimeType: preferredType })
        : new MediaRecorder(stream)
      audioChunksRef.current = []
      recordingStartedAt.current = Date.now()
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data)
      }
      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop())
        const mimeType = recorder.mimeType || 'audio/webm'
        const blob = new Blob(audioChunksRef.current, { type: mimeType })
        audioChunksRef.current = []
        setRecording(false)
        if (blob.size === 0) {
          showToast('No audio captured', 'Try recording your voice again.')
          return
        }
        const extension = mimeType.includes('ogg') ? 'ogg' : mimeType.includes('mp4') ? 'm4a' : 'webm'
        onVoiceMessage(new File([blob], `voice-message-${Date.now()}.${extension}`, { type: mimeType }))
      }
      recorder.onerror = () => {
        stream.getTracks().forEach((track) => track.stop())
        setRecording(false)
        showToast('Recording failed', 'Please check microphone permission and try again.')
      }
      recorderRef.current = recorder
      recorder.start()
      setRecording(true)
    } catch {
      showToast('Microphone permission needed', 'Allow microphone access to record a voice message.')
    }
  }

  function selectAttachment(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]
    if (file) onAttach(file)
    event.currentTarget.value = ''
  }

  return (
    <div className="border-t border-line bg-surface px-3 py-2.5">
      {recording ? (
        <div className="mb-2 flex items-center gap-2.5 rounded-full border border-accent/30 bg-accent/[0.06] px-4 py-2 animate-fade-in">
          <span className="flex h-2 w-2 animate-pulse-soft rounded-full bg-accent" aria-hidden />
          <p className="flex-1 text-xs text-ink-secondary">
            Recording voice message… <span className="text-ink-muted">Your audio is not sent until you stop.</span>
          </p>
          <IconButton
            label="Stop recording"
            icon={<Square className="h-3.5 w-3.5" />}
            size="sm"
            variant="outline"
            onClick={toggleRecording}
          />
        </div>
      ) : null}

      <input
        ref={fileInputRef}
        type="file"
        accept={ACCEPTED_ATTACHMENTS}
        className="hidden"
        aria-label="Choose an attachment"
        onChange={selectAttachment}
      />

      <div className="flex items-end gap-2">
        <IconButton
          label="Attach file"
          icon={<Paperclip className="h-5 w-5" />}
          onClick={() => fileInputRef.current?.click()}
        />

        <div className="relative min-w-0 flex-1">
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
              'max-h-28 min-h-[44px] w-full resize-none rounded-full border border-transparent bg-raised py-2.5 pl-4 pr-12 text-sm text-ink placeholder:text-ink-muted',
              'transition-colors duration-150 tm-focus focus:border-primary/40 focus:bg-surface',
            )}
          />
          <IconButton
            label="Add emoji"
            icon={<Smile className="h-5 w-5" />}
            size="sm"
            className="absolute bottom-1 right-1.5"
            onClick={addEmoji}
          />
        </div>

        {text.trim() ? (
          <IconButton
            label="Send message"
            icon={<Send className="h-[18px] w-[18px]" />}
            variant="primary"
            size="lg"
            onClick={submit}
          />
        ) : (
          <IconButton
            label={recording ? 'Stop recording' : 'Record voice message'}
            icon={<Mic className="h-5 w-5" />}
            size="lg"
            variant={recording ? 'primary' : 'outline'}
            onClick={toggleRecording}
          />
        )}
      </div>
    </div>
  )
}
