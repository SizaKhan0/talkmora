import { LANGUAGES } from '../lib/languages'
import { Select } from './ui/Select'

interface LanguageSelectProps {
  value: string
  onChange: (code: string) => void
  /** Exclude a language code (e.g. the other side of a pair). */
  exclude?: string
  className?: string
}

/** Language dropdown backed by the shared language list. */
export function LanguageSelect({ value, onChange, exclude, className }: LanguageSelectProps) {
  return (
    <Select
      aria-label="Language"
      className={className}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      options={LANGUAGES.filter((language) => language.code !== exclude).map((language) => ({
        value: language.code,
        label: `${language.name} — ${language.nativeName}`,
        prefix: language.flag,
      }))}
    />
  )
}
