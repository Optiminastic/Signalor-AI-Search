'use client'

import { ToolbarSelect } from '@/features/catalyst/components/ToolbarSelect'

const TONE = {
  neutral: 'border-[var(--cat-card-border)] text-[var(--cat-ink-2)]',
  good: 'border-transparent bg-[color-mix(in_srgb,#2FBE7E_14%,transparent)] text-[var(--cat-ink)]',
  bad: 'border-transparent bg-[color-mix(in_srgb,#E5484D_14%,transparent)] text-[var(--cat-ink)]',
}

/** A small inline tag (New, Lost, nofollow, Broken, Spam…). */
export function Tag({
  tone = 'neutral',
  children,
}: {
  tone?: keyof typeof TONE
  children: string
}): JSX.Element {
  return (
    <span
      className={`inline-flex items-center rounded border px-1.5 text-[11px] leading-[18px] font-medium ${TONE[tone]}`}
    >
      {children}
    </span>
  )
}

interface FilterSelectProps {
  label: string
  value: string
  options: { value: string; label: string }[]
  onChange: (value: string | undefined) => void
}

/** A toolbar select whose first option ("All …") clears the filter. */
export function FilterSelect({ label, value, options, onChange }: FilterSelectProps): JSX.Element {
  return (
    <ToolbarSelect
      label={label}
      value={value}
      options={options}
      onChange={v => onChange(v || undefined)}
    />
  )
}

interface FilterToggleProps {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
}

/** A checkbox filter in the toolbar. */
export function FilterToggle({ label, checked, onChange }: FilterToggleProps): JSX.Element {
  return (
    <label className="inline-flex h-[34px] cursor-pointer items-center gap-2 rounded-lg border border-[var(--cat-card-border)] px-3 text-[13px] text-[var(--cat-ink)] hover:bg-[var(--cat-hover)]">
      <input
        type="checkbox"
        checked={checked}
        onChange={e => onChange(e.target.checked)}
        className="accent-[var(--cat-ink)]"
      />
      {label}
    </label>
  )
}

/** "https://www.x.com/a/" -> "x.com/a". */
export function shortUrl(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
}

/** The page's address without its tracking part: "a.com/x?utm=1#top" -> "a.com/x". */
export function pageAddress(url: string): string {
  return shortUrl(url.replace(/[?#].*$/, ''))
}

const ENTITIES: Record<string, string> = {
  amp: '&',
  quot: '"',
  apos: "'",
  '#39': "'",
  lt: '<',
  gt: '>',
}

/** Text as people read it: undoes HTML escaping, including double escaping like `&amp;amp;`. */
export function readable(text: string): string {
  let out = text
  for (let i = 0; i < 3; i += 1) {
    const next = out.replace(
      /&(amp|quot|apos|#39|lt|gt);/g,
      (_, name: string) => ENTITIES[name] ?? '',
    )
    if (next === out) break
    out = next
  }
  return out
}
