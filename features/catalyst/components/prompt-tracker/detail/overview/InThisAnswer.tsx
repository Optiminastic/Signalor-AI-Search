'use client'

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

function Sources({ citations }: { citations: Citation[] }): JSX.Element {
  if (citations.length === 0) {
    return (
      <p className="mt-4 text-[12.5px] text-[var(--cat-ink-3)]">This response cited no sources.</p>
    )
  }
  return (
    <div className="mt-4">
      <h4 className="text-[12px] text-[var(--cat-ink-3)] tabular-nums">
        Sources ({citations.length})
      </h4>
      <ul className="mt-1.5">
        {citations.map(c => (
          <li key={c.url}>
            <a
              href={c.url}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="flex min-w-0 items-center gap-2.5 py-1 text-[12.5px] text-[var(--cat-ink-2)] hover:text-[var(--cat-ink)]"
            >
              <SiteFavicon domain={c.domain} size={16} title={c.domain} />
              <span className="truncate">{c.title || c.domain}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

function BrandRows({ rows }: { rows: AnswerBrandRow[] }): JSX.Element {
  return (
    <tbody>
      {rows.map(({ brand, color }) => (
        <tr key={`${brand.name}-${brand.domain}`} className="border-t border-[var(--cat-border)]">
          <td className="py-2 pr-3">
            <span
              className={`flex items-center gap-2.5 ${brand.mentioned || brand.cited ? 'text-[var(--cat-ink)]' : 'text-[var(--cat-ink-3)]'}`}
            >
              <span
                aria-hidden
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: color }}
              />
              <span className="truncate">{brand.name}</span>
            </span>
          </td>
          <td className="py-2 text-right text-[var(--cat-ink)] tabular-nums">{brand.mentions}</td>
          <td className="py-2 text-right text-[var(--cat-ink)]">{brand.cited ? 'Yes' : 'No'}</td>
        </tr>
      ))}
    </tbody>
  )
}

/** Every tracked brand in this answer, then all its sources. */
export function InThisAnswer({ rows, citations }: InThisAnswerProps): JSX.Element {
  const named = rows.filter(r => r.brand.mentioned).length
  return (
    <div>
      <table className="w-full text-left text-[13px]">
        <thead>
          <tr className="text-[12px] text-[var(--cat-ink-3)]">
            <th className="pb-3 font-normal">
              {named} of {rows.length} brands mentioned
            </th>
            <th className="w-24 pb-3 text-right font-normal">Mentions</th>
            <th className="w-20 pb-3 text-right font-normal">Cited</th>
          </tr>
        </thead>
        <BrandRows rows={rows} />
      </table>
      <Sources citations={citations} />
    </div>
  )
}
