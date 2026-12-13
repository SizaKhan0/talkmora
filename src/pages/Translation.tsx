import { useState } from 'react'
import {
  ArrowLeftRight,
  Check,
  Copy,
  Eraser,
  History,
  Languages,
  Sparkles,
  Volume2,
} from 'lucide-react'
import { translationHistory as demoHistory, type DemoTranslationHistoryItem } from '../lib/demo-data'
import { languageLabel, languageByCode } from '../lib/languages'
import { DEMO_SAMPLE_PHRASES, demoTranslate } from '../lib/demo-translations'
import { copyToClipboard, useDemoNotice } from '../hooks/useDemoNotice'
import { translationProviderReady } from '../integrations/config'
import { Button } from '../components/ui/Button'
import { Card, SectionCard } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { IconButton } from '../components/ui/IconButton'
import { NoticeBanner } from '../components/ui/NoticeBanner'
import { LanguageSelect } from '../components/LanguageSelect'

export function Translation() {
  const [from, setFrom] = useState('bn')
  const [to, setTo] = useState('en')
  const [text, setText] = useState('সুপ্রভাত')
  const [history, setHistory] = useState<DemoTranslationHistoryItem[]>(demoHistory)
  const [copied, setCopied] = useState(false)
  const { notice, show, dismiss } = useDemoNotice()

  const result = demoTranslate(text, to)
  const providerReady = translationProviderReady()

  function swapLanguages() {
    setFrom(to)
    setTo(from)
    if (result.text) setText(result.text)
  }

  function clearAll() {
    setText('')
    setCopied(false)
  }

  async function copyResult() {
    if (result.text && (await copyToClipboard(result.text))) {
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    }
  }

  function listen() {
    show(
      'Speech playback is a preview',
      'Text-to-speech will be powered by open speech models (Hugging Face) in a later batch. No audio is generated in this build.',
    )
  }

  function trySample(phrase: string) {
    setText(phrase)
    setHistory((list) => {
      const entry = demoTranslate(phrase, to)
      if (!entry.text) return list
      return [
        {
          id: `t-${Date.now()}`,
          from,
          to,
          input: phrase,
          output: entry.text,
          time: 'Just now',
        },
        ...list,
      ]
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Translation</h1>
          <p className="mt-1 max-w-2xl text-sm text-ink-muted">
            Translate text between {languageLabel('bn')}, {languageLabel('en')}, {languageLabel('ar')},{' '}
            {languageLabel('hi')}, {languageLabel('es')}, {languageLabel('fr')}, {languageLabel('zh')},{' '}
            {languageLabel('ja')} and 16 more languages.
          </p>
        </div>
        <Badge tone="demo" className="mt-1">
          <Sparkles className="h-3 w-3" /> Demo phrasebook mode
        </Badge>
      </div>

      <NoticeBanner tone="demo" title="Sample translations only — no AI provider connected">
        {providerReady ? (
          'A translation provider is configured in this environment, but live translation is enabled in a later batch. Output below comes from a preset demo phrasebook.'
        ) : (
          <>
            Until a provider (Hugging Face) is connected in Settings → Integrations, TalkMora translates
            only preset phrases from a demo phrasebook and labels every result as <strong>Demo</strong>.
            Unmatched text shows no fake output — try the sample phrases below.
          </>
        )}
      </NoticeBanner>

      {notice ? (
        <NoticeBanner tone="info" title={notice.title} onDismiss={dismiss}>
          {notice.body}
        </NoticeBanner>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        {/* Translator */}
        <Card className="overflow-hidden">
          {/* Language bar */}
          <div className="flex flex-wrap items-end gap-3 border-b border-line bg-sunken/50 px-5 py-4">
            <LanguageSelect label="Source language" value={from} onChange={setFrom} exclude={to} className="min-w-[180px] flex-1" />
            <IconButton
              label="Swap source and target languages"
              icon={<ArrowLeftRight className="h-4 w-4" />}
              variant="outline"
              onClick={swapLanguages}
              className="mb-0.5"
            />
            <LanguageSelect label="Target language" value={to} onChange={setTo} exclude={from} className="min-w-[180px] flex-1" />
          </div>

          {/* Input / output */}
          <div className="grid divide-y divide-line lg:grid-cols-2 lg:divide-x lg:divide-y-0">
            {/* Source */}
            <div className="flex flex-col p-5">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  {languageByCode(from)?.flag} {languageLabel(from)}
                </span>
                <div className="flex items-center gap-1">
                  <IconButton label="Clear text" icon={<Eraser className="h-4 w-4" />} size="sm" onClick={clearAll} />
                  <IconButton label="Listen to source (preview)" icon={<Volume2 className="h-4 w-4" />} size="sm" onClick={listen} />
                </div>
              </div>
              <textarea
                value={text}
                onChange={(event) => setText(event.target.value)}
                aria-label="Text to translate"
                rows={7}
                placeholder="Type or paste text to translate…"
                className="w-full flex-1 resize-none rounded-xl border border-line bg-surface px-4 py-3 text-sm leading-relaxed text-ink placeholder:text-ink-muted tm-focus focus:border-primary/60"
              />
              <div className="mt-2 flex items-center justify-between">
                <span className="text-[11px] text-ink-muted">{text.length} characters</span>
                <Button
                  variant="primary"
                  size="sm"
                  icon={<Languages className="h-3.5 w-3.5" />}
                  disabled={!text.trim()}
                  onClick={() => trySample(text)}
                >
                  Translate
                </Button>
              </div>
            </div>

            {/* Target */}
            <div className="flex flex-col bg-sunken/30 p-5">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  {languageByCode(to)?.flag} {languageLabel(to)}
                </span>
                <div className="flex items-center gap-1">
                  <IconButton
                    label={copied ? 'Copied' : 'Copy translation'}
                    icon={copied ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />}
                    size="sm"
                    onClick={copyResult}
                    disabled={!result.text}
                  />
                  <IconButton label="Listen to translation (preview)" icon={<Volume2 className="h-4 w-4" />} size="sm" onClick={listen} />
                </div>
              </div>

              <div className="flex-1 rounded-xl border border-dashed border-line bg-surface px-4 py-3">
                {result.text ? (
                  <div className="animate-fade-in">
                    <Badge tone="demo">Demo translation</Badge>
                    <p className="mt-3 text-sm leading-relaxed text-ink">{result.text}</p>
                  </div>
                ) : (
                  <div className="flex h-full flex-col items-center justify-center py-6 text-center">
                    <Languages className="h-8 w-8 text-ink-muted/50" />
                    <p className="mt-3 text-xs font-medium text-ink-secondary">No demo translation available</p>
                    <p className="mt-1 max-w-[240px] text-[11px] leading-relaxed text-ink-muted">
                      This build only translates preset phrases. Try one of the samples below — or connect a
                      provider in Settings → Integrations for real translation.
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-2 flex flex-wrap gap-1.5">
                <span className="mr-1 text-[11px] text-ink-muted">Try:</span>
                {DEMO_SAMPLE_PHRASES.map((phrase) => (
                  <button
                    key={phrase}
                    type="button"
                    onClick={() => trySample(phrase)}
                    className="tm-focus rounded-full border border-line px-2.5 py-1 text-[11px] text-ink-secondary transition-colors hover:border-primary/50 hover:bg-primary/5 hover:text-primary"
                  >
                    {phrase}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Card>

        {/* History */}
        <SectionCard
          title="Translation history"
          subtitle="Stored locally in this preview"
          flush
          action={<History className="h-4 w-4 text-ink-muted" />}
          className="h-fit"
        >
          <ul className="divide-y divide-line/70">
            {history.slice(0, 7).map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => {
                    setFrom(item.from)
                    setTo(item.to)
                    setText(item.input)
                  }}
                  className="tm-focus w-full px-5 py-3 text-left transition-colors hover:bg-ink/[0.03]"
                >
                  <div className="flex items-center gap-1.5 text-[10px] text-ink-muted">
                    <span>
                      {languageByCode(item.from)?.flag} {languageLabel(item.from)} → {languageByCode(item.to)?.flag}{' '}
                      {languageLabel(item.to)}
                    </span>
                    <span>·</span>
                    <span>{item.time}</span>
                  </div>
                  <p className="mt-1 truncate text-xs font-medium text-ink">{item.input}</p>
                  <p className="mt-0.5 truncate text-xs text-ink-muted">{item.output}</p>
                </button>
              </li>
            ))}
          </ul>
          <div className="border-t border-line px-5 py-3 text-center">
            <Badge tone="demo">Demo history · not synced to an account yet</Badge>
          </div>
        </SectionCard>
      </div>
    </div>
  )
}
