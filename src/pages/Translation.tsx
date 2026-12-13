import { useState } from 'react'
import { ArrowLeftRight, Check, Copy, Eraser, Languages, Volume2 } from 'lucide-react'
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
        <NoticeBanner tone="demo" title="Demo mode — no AI translation provider is connected">
          Results come from a small preset phrasebook and are labelled “Demo”. Unmatched text shows no
          fake output. Real translation (Hugging Face) arrives in a later build batch.
        </NoticeBanner>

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
                      This build only translates preset phrases. Try a sample below — real translation
                      arrives when a provider is connected.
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
