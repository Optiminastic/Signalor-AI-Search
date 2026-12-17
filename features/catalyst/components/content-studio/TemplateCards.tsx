'use client'

import type { ArticleTemplate } from '@/lib/api/content-studio'

import { STARTER_TEMPLATES } from './starter-templates'

interface TemplateCardsProps {
  saved: ArticleTemplate[]
  /** "starter-…" or "saved-<id>". */
  value: string
  suggested: string
  onChange: (key: string) => void
}

interface CardProps {
  title: string
  text: string
  selected: boolean
  badge?: string
  onClick: () => void
}

function Card({ title, text, selected, badge, onClick }: CardProps): JSX.Element {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onClick}
      className={`flex cursor-pointer flex-col gap-1 rounded-lg border px-3 py-2.5 text-left transition-colors ${
        selected
          ? 'border-[#e04a3d] bg-[#e04a3d]/5'
          : 'border-[var(--cat-control-border)] hover:bg-[var(--cat-hover)]'
      }`}
    >
      <span className="flex items-center gap-2 text-[13px] font-semibold text-[var(--cat-ink)]">
        {title}
        {badge ? (
          <span className="rounded bg-[#e04a3d]/10 px-1.5 py-0.5 text-[10.5px] font-semibold text-[#e04a3d]">
            {badge}
          </span>
        ) : null}
      </span>
      <span className="text-[12px] text-[var(--cat-ink-3)]">{text}</span>
    </button>
  )
}

/** Step 2: one of the four ready-made templates, or one you saved. */
export function TemplateCards({
  saved,
  value,
  suggested,
  onChange,
}: TemplateCardsProps): JSX.Element {
  return (
    <div role="radiogroup" aria-label="Template" className="grid gap-2 sm:grid-cols-2">
      {STARTER_TEMPLATES.map(t => (
        <Card
          key={t.key}
          title={t.name}
          text={t.description}
          selected={value === t.key}
          badge={t.key === suggested ? 'Fits these prompts' : undefined}
          onClick={() => onChange(t.key)}
        />
      ))}
      {saved.map(t => (
        <Card
          key={t.id}
          title={t.name}
          text="Your saved template"
          selected={value === `saved-${t.id}`}
          onClick={() => onChange(`saved-${t.id}`)}
        />
      ))}
    </div>
  )
}
