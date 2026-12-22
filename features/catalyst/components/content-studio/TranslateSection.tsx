'use client'

import { LANGUAGES } from '@/lib/api/content-studio'

import { patchSettings, type SectionProps } from './settings-patch'

const MAX_LANGUAGES = 3

/** Extra languages: each becomes its own article, translated from the original. */
export function TranslateSection({ settings, onChange }: SectionProps): JSX.Element {
  const chosen = settings.translate.languages
  const source = settings.content.language
  const toggle = (code: string): void => {
    const next = chosen.includes(code) ? chosen.filter(c => c !== code) : [...chosen, code]
    onChange(patchSettings(settings, 'translate', { languages: next }))
  }
  return (
    <div className="flex flex-col gap-3">
      <p className="text-[12px] text-[var(--cat-ink-3)]">
        Pick up to {MAX_LANGUAGES}. Each translation is a separate article you can review and
        publish.
      </p>
      <div className="flex flex-wrap gap-2">
        {Object.entries(LANGUAGES)
          .filter(([code]) => code !== source)
          .map(([code, name]) => {
            const on = chosen.includes(code)
            const full = !on && chosen.length >= MAX_LANGUAGES
            return (
              <button
                key={code}
                type="button"
                aria-pressed={on}
                disabled={full}
                onClick={() => toggle(code)}
                className={`h-[30px] cursor-pointer rounded-full border px-3 text-[13px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                  on
                    ? 'border-[#e04a3d] bg-[#e04a3d]/10 text-[#e04a3d]'
                    : 'border-[var(--cat-control-border)] text-[var(--cat-ink-2)] hover:bg-[var(--cat-hover)]'
                }`}
              >
                {name}
              </button>
            )
          })}
      </div>
    </div>
  )
}
