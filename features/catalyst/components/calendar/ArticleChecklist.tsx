'use client'

import type { ArticleSummary } from '@/lib/api/content-studio'

interface ArticleChecklistProps {
  articles: ArticleSummary[]
  picked: number[]
  onChange: (ids: number[]) => void
}

interface RowProps {
  article: ArticleSummary
  position: number
  onToggle: (id: number) => void
}

function Row({ article, position, onToggle }: RowProps): JSX.Element {
  return (
    <label className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 hover:bg-[var(--cat-hover)]">
      <input
        type="checkbox"
        className="accent-[#e04a3d]"
        checked={position > 0}
        onChange={() => onToggle(article.id)}
      />
      <span className="min-w-0 truncate text-[13px] text-[var(--cat-ink)]">
        {article.title || article.topic}
      </span>
      {position > 0 ? (
        <span className="ml-auto text-[11.5px] text-[var(--cat-ink-3)]">#{position}</span>
      ) : null}
    </label>
  )
}

/** Tick the written articles to schedule, in the order they'll go out. */
export function ArticleChecklist({
  articles,
  picked,
  onChange,
}: ArticleChecklistProps): JSX.Element {
  if (!articles.length) {
    return (
      <p className="text-[12.5px] text-[var(--cat-ink-3)]">
        No written articles ready to schedule. Write one on the Content page, or fix the
        check&apos;s notes on a flagged one.
      </p>
    )
  }
  const toggle = (id: number): void =>
    onChange(picked.includes(id) ? picked.filter(x => x !== id) : [...picked, id])
  return (
    <fieldset className="flex max-h-[220px] flex-col gap-1 overflow-y-auto">
      <legend className="mb-1 text-[12px] font-semibold text-[var(--cat-ink-2)]">Articles</legend>
      {articles.map(a => (
        <Row key={a.id} article={a} position={picked.indexOf(a.id) + 1} onToggle={toggle} />
      ))}
    </fieldset>
  )
}
