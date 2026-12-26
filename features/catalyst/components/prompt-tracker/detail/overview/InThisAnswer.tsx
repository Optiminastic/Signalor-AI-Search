'use client'

import { useState } from 'react'

import { SiteFavicon } from '@/features/catalyst/components/SiteFavicon'
import type { AnswerBrand } from '@/features/catalyst/prompt-answer-brands'
import type { Citation } from '@/features/catalyst/prompt-tracker-data'

export interface AnswerBrandRow {
  brand: AnswerBrand
  color: string
}

interface InThisAnswerProps {
  rows: AnswerBrandRow[]
  citations: Citation[]
}

function sourcesLine(citations: Citation[]): string {
  const domains = [...new Set(citations.map(c => c.domain))]
  const named = domains.slice(0, 2).join(', ')
  const more = citations.length - Math.min(2, domains.length)
  const label = `${citations.length} ${citations.length === 1 ? 'source' : 'sources'}`
  return more > 0 ? `${label}: ${named} and ${more} more` : `${label}: ${named}`
}

function Sources({ citations }: { citations: Citation[] }): JSX.Element {
  const [open, setOpen] = useState(false)
  if (citations.length === 0) {
    return <p className="mt-5 text-[13px] text-[var(--cat-ink-3)]">This answer cited no sources.</p>
  }
  return (
    <div className="mt-5">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(o => !o)}
        className="text-left text-[13px] text-[var(--cat-ink-2)] hover:text-[var(--cat-ink)]"
      >
        {sourcesLine(citations)}
      </button>
      {open && (
        <ul className="mt-2 space-y-1">
          {citations.map(c => (
            <li key={c.url}>
              <a
                href={c.url}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="flex min-w-0 items-center gap-2.5 py-1 text-[13px] text-[var(--cat-ink-2)] hover:text-[var(--cat-ink)]"
              >
                <SiteFavicon domain={c.domain} size={16} title={c.domain} />
                <span className="truncate">{c.title || c.domain}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function BrandRows({ rows }: { rows: AnswerBrandRow[] }): JSX.Element {
  return (
    <tbody>
      {rows.map(({ brand, color }) => (
        <tr key={`${brand.name}-${brand.domain}`} className="border-t border-[var(--cat-border)]">
          <td className="py-3.5 pr-3">
            <span className="flex items-center gap-2.5 text-[var(--cat-ink)]">
              <span
                aria-hidden
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: color }}
              />
              <span className="truncate">{brand.name}</span>
            </span>
          </td>
          <td className="py-3.5 text-right text-[var(--cat-ink)] tabular-nums">{brand.mentions}</td>
          <td className="py-3.5 text-right text-[var(--cat-ink)]">{brand.cited ? 'Yes' : 'No'}</td>
        </tr>
      ))}
    </tbody>
  )
}

/** The tracked brands this answer names or cites, then its sources. */
export function InThisAnswer({ rows, citations }: InThisAnswerProps): JSX.Element {
  const present = rows.filter(r => r.brand.mentioned || r.brand.cited)
  return (
    <div>
      <table className="w-full text-left text-[14px]">
        <thead>
          <tr className="text-[12.5px] text-[var(--cat-ink-3)]">
            <th className="pb-3 font-normal">In this answer</th>
            <th className="w-24 pb-3 text-right font-normal">Mentions</th>
            <th className="w-20 pb-3 text-right font-normal">Cited</th>
          </tr>
        </thead>
        <BrandRows rows={present} />
      </table>
      {present.length === 0 && (
        <p className="border-t border-[var(--cat-border)] pt-3 text-[13px] text-[var(--cat-ink-3)]">
          No tracked brand is named in this answer.
        </p>
      )}
      <Sources citations={citations} />
    </div>
  )
}
