import { LANGUAGES } from '../lib/languages'
import { Select } from './ui/Select'

interface LanguageSelectProps {
  label?: string
  value: string
  onChange: (code: string) => void
  /** Exclude a language code (e.g. the other side of a pair). */
  exclude?: string
  className?: string
  id?: string
}

/** Language dropdown backed by the shared language list. */
export function LanguageSelect({ label, value, onChange, exclude, className, id }: LanguageSelectProps) {
  return (
    <Select
      id={id}
      label={label}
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
