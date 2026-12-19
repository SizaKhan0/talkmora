import { useEffect, useRef, useState, type ChangeEvent } from 'react'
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
const MAX_VOICE_BYTES = 45 * 1024 * 1024
const MAX_VOICE_DURATION_MS = 2 * 60 * 1000

export function Composer({ placeholder = 'Type a message...', onSend, onVoiceMessage, onAttach }: ComposerProps) {
  const [text, setText] = useState('')
  const [recording, setRecording] = useState(false)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const recorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const audioChunksRef = useRef<BlobPart[]>([])
  const audioBytesRef = useRef(0)
  const discardRecordingRef = useRef(false)
  const mountedRef = useRef(true)
  const recordingTimerRef = useRef<number | null>(null)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      discardRecordingRef.current = true
      if (recordingTimerRef.current !== null) window.clearTimeout(recordingTimerRef.current)
      recordingTimerRef.current = null
      const recorder = recorderRef.current
      if (recorder && recorder.state !== 'inactive') recorder.stop()
      streamRef.current?.getTracks().forEach((track) => track.stop())
      streamRef.current = null
      recorderRef.current = null
      audioChunksRef.current = []
      audioBytesRef.current = 0
    }
  }, [])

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

    let stream: MediaStream | null = null
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (!mountedRef.current) {
        stream.getTracks().forEach((track) => track.stop())
        return
      }

      const preferredType = ['audio/webm;codecs=opus', 'audio/ogg;codecs=opus', 'audio/mp4']
        .find((type) => MediaRecorder.isTypeSupported(type))
      const recorder = preferredType
        ? new MediaRecorder(stream, { mimeType: preferredType })
        : new MediaRecorder(stream)

      streamRef.current = stream
      audioChunksRef.current = []
      audioBytesRef.current = 0
      discardRecordingRef.current = false

      recorder.ondataavailable = (event) => {
        if (event.data.size === 0 || discardRecordingRef.current) return
        audioBytesRef.current += event.data.size
        if (audioBytesRef.current > MAX_VOICE_BYTES) {
          discardRecordingRef.current = true
          if (recorder.state !== 'inactive') recorder.stop()
          if (mountedRef.current) {
            setRecording(false)
            showToast('Voice message too large', 'Recording stopped at the 45 MB safety limit. Please record a shorter message.')
          }
          return
        }
        audioChunksRef.current.push(event.data)
      }

      recorder.onstop = () => {
        stream?.getTracks().forEach((track) => track.stop())
        if (streamRef.current === stream) streamRef.current = null
        if (recorderRef.current === recorder) recorderRef.current = null
        if (recordingTimerRef.current !== null) window.clearTimeout(recordingTimerRef.current)
        recordingTimerRef.current = null
        if (mountedRef.current) setRecording(false)

        if (discardRecordingRef.current || !mountedRef.current) {
          audioChunksRef.current = []
          audioBytesRef.current = 0
          return
        }

        const recorderMimeType = recorder.mimeType || 'audio/webm'
        const mimeType = recorderMimeType.split(';')[0]
        const blob = new Blob(audioChunksRef.current, { type: recorderMimeType })
        audioChunksRef.current = []
        audioBytesRef.current = 0
        if (blob.size === 0 || blob.size > MAX_VOICE_BYTES) {
          showToast('No usable audio captured', 'Try recording a shorter voice message.')
          return
        }
        const extension = mimeType.includes('ogg') ? 'ogg' : mimeType.includes('mp4') ? 'm4a' : 'webm'
        onVoiceMessage(new File([blob], `voice-message-${Date.now()}.${extension}`, { type: mimeType }))
      }

      recorder.onerror = () => {
        discardRecordingRef.current = true
        stream?.getTracks().forEach((track) => track.stop())
        if (streamRef.current === stream) streamRef.current = null
        if (recordingTimerRef.current !== null) window.clearTimeout(recordingTimerRef.current)
        recordingTimerRef.current = null
        if (mountedRef.current) {
          setRecording(false)
          showToast('Recording failed', 'Please check microphone permission and try again.')
        }
      }

      recorderRef.current = recorder
      recorder.start(1000)
      setRecording(true)
      recordingTimerRef.current = window.setTimeout(() => {
        if (recorder.state !== 'inactive') recorder.stop()
        if (mountedRef.current) {
          setRecording(false)
          showToast('Recording limit reached', 'Voice messages are limited to two minutes.')
        }
      }, MAX_VOICE_DURATION_MS)
    } catch {
      stream?.getTracks().forEach((track) => track.stop())
      if (streamRef.current === stream) streamRef.current = null
      if (mountedRef.current) {
        setRecording(false)
        showToast('Microphone permission needed', 'Allow microphone access to record a voice message.')
      }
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
