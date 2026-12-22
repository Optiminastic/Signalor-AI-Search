'use client'

import type { CodoseoPage } from '@/lib/api/siteAuditCodoseo'

interface SiteAuditPageDetailProps {
  page: CodoseoPage
}

function text(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined || value === '') return '-'
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  return String(value)
}

function sizeKb(bytes: number | null): string {
  return bytes === null ? '-' : `${Math.round(bytes / 1024)} KB`
}

/** Everything CodoSEO recorded for one page, shown under its table row. */
export function SiteAuditPageDetail({ page }: SiteAuditPageDetailProps): JSX.Element {
  const rows: [string, string][] = [
    ['Title', text(page.title)],
    ['Meta description', text(page.meta_description)],
    ['H1', page.h1 && page.h1.length > 0 ? page.h1.join(' · ') : '-'],
    ['Canonical', text(page.canonical)],
    ['Indexability', text(page.indexability)],
    ['Redirects to', text(page.redirect_target)],
    ['Content type', text(page.content_type)],
    ['Size', sizeKb(page.size_bytes)],
    ['Depth from home', text(page.depth)],
    ['Internal links in', text(page.inlinks)],
    ['In sitemap', text(page.in_sitemap)],
    ['Fetch error', text(page.error)],
  ]
  return (
    <dl className="grid grid-cols-[150px_1fr] gap-x-3 gap-y-1 px-3 py-2.5 text-[12px]">
      {rows.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="text-[var(--cat-ink-3)]">{label}</dt>
          <dd className="break-words text-[var(--cat-ink)]">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
