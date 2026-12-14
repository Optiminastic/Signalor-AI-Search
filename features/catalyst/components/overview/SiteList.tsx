'use client'

import { useState } from 'react'

import { BrandFavicon } from '@/features/catalyst/components/competitors/BrandFavicon'
import {
  DOMAIN_CATEGORIES,
  type CitedDomain,
  type DomainAnalysis,
  type DomainCategory,
} from '@/features/catalyst/domain-categories'
import { ExternalLink } from '@/lib/icons'

/** Sites shown before "Show all". */
export const SITES_SHOWN = 6

type Site = CitedDomain & { category: DomainCategory }

function SiteRow({ site, total }: { site: Site; total: number }): JSX.Element {
  const { label, color } = DOMAIN_CATEGORIES[site.category]
  const share = total > 0 ? Math.round((site.citations / total) * 100) : 0
  return (
    <li
      data-site="true"
      className="flex items-center gap-3 rounded-xl border border-[var(--cat-card-border)] px-3 py-2"
    >
      <BrandFavicon domain={site.domain} name={site.domain} color="#a1a1aa" size={24} />
      <span className="min-w-0 flex-1">
        <a
          href={`https://${site.domain}`}
          target="_blank"
          rel="noopener noreferrer nofollow"
          title={`Open ${site.domain}`}
          className="flex max-w-full items-center gap-1 text-[13px] font-medium text-[var(--cat-ink)] hover:underline"
        >
          <span className="truncate">{site.domain}</span>
          <ExternalLink size={11} className="shrink-0 text-[var(--cat-ink-3)]" aria-hidden />
        </a>
        <span className="inline-flex items-center gap-1.5 text-[11.5px] text-[var(--cat-ink-3)]">
          <span className="size-1.5 shrink-0 rounded-full" style={{ background: color }} />
          {label}
        </span>
      </span>
      <span className="shrink-0 text-right text-[14px] font-semibold text-[var(--cat-ink)] tabular-nums">
        {site.citations}
        <span className="ml-1 text-[11.5px] font-normal text-[var(--cat-ink-3)]">({share}%)</span>
      </span>
    </li>
  )
}

/** The cited sites, most-cited first: logo, domain, its type and its citations (share). */
export function SiteList({ data }: { data: DomainAnalysis }): JSX.Element {
  const [all, setAll] = useState(false)
  const sites = data.categories
    .flatMap(c => c.domains.map(d => ({ ...d, category: c.category })))
    .sort((a, b) => b.citations - a.citations || a.domain.localeCompare(b.domain))
  const total = sites.reduce((sum, s) => sum + s.citations, 0)
  const shown = all ? sites : sites.slice(0, SITES_SHOWN)
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-2">
      <ul className="flex flex-col gap-2">
        {shown.map(site => (
          <SiteRow key={site.domain} site={site} total={total} />
        ))}
      </ul>
      {sites.length > SITES_SHOWN && (
        <button
          type="button"
          onClick={() => setAll(v => !v)}
          aria-expanded={all}
          className="self-start rounded-md px-2 py-1 text-[12.5px] font-medium text-[var(--cat-ink-2)] hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)]"
        >
          {all ? 'Show fewer' : `Show all ${sites.length} sites`}
        </button>
      )}
    </div>
  )
}
