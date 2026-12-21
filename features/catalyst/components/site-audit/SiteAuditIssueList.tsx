'use client'

import { useMemo, useState } from 'react'

import { TransitionLink } from '@/components/TransitionLink'
import { severityColor } from '@/features/catalyst/components/site-audit/site-audit-styles'
import { issueFacets, type Facet } from '@/features/catalyst/site-audit-pages'
import { useBrandPath } from '@/hooks/useBrandPath'
import type { CodoseoCrawl } from '@/lib/api/siteAuditCodoseo'
import { ChevronDown, ExternalLink } from '@/lib/icons'

/** Pages listed under an issue before "Show all" is needed. */
const PAGES_COLLAPSED = 10

const SECTIONS = [
  { severity: 'critical', title: 'Errors' },
  { severity: 'warning', title: 'Warnings' },
  { severity: 'notice', title: 'Notices' },
] as const

/** The pages each check fired on, so an issue can list every one of them. */
function pagesByIssue(crawl: CodoseoCrawl): Map<string, string[]> {
  const out = new Map<string, string[]>()
  for (const page of crawl.pages) {
    for (const id of page.issues) out.set(id, [...(out.get(id) ?? []), page.url])
  }
  return out
}

function PageLinks({ urls }: { urls: string[] }): JSX.Element {
  const [showAll, setShowAll] = useState(false)
  const shown = showAll ? urls : urls.slice(0, PAGES_COLLAPSED)
  return (
    <div className="flex flex-col gap-1.5 px-9 pb-3">
      {shown.map(url => (
        <a
          key={url}
          href={url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex max-w-full items-center gap-1.5 text-[12.5px] break-all text-[var(--cat-ink-2)] hover:text-[var(--cat-ink)]"
        >
          <ExternalLink size={12} className="shrink-0 text-[var(--cat-ink-3)]" />
          {url}
        </a>
      ))}
      {urls.length > PAGES_COLLAPSED && (
        <button
          type="button"
          onClick={() => setShowAll(v => !v)}
          className="self-start text-[12.5px] font-medium text-[var(--cat-ink-2)] hover:text-[var(--cat-ink)]"
        >
          {showAll ? 'Show fewer pages' : `Show all ${urls.length} pages`}
        </button>
      )}
    </div>
  )
}

interface IssueRowProps {
  facet: Facet
  urls: string[]
  actionId: string | number | null | undefined
}

/** "12 pages have <issue>", a How to fix link, and every affected page on expand. */
function IssueRow({ facet, urls, actionId }: IssueRowProps): JSX.Element {
  const brandPath = useBrandPath()
  const [open, setOpen] = useState(false)
  return (
    <li className="border-t border-[var(--cat-border)] first:border-t-0">
      <div className="flex items-center gap-3 px-3 py-2.5">
        <button
          type="button"
          onClick={() => setOpen(o => !o)}
          aria-expanded={open}
          className="flex min-w-0 flex-1 items-center gap-2 text-left text-[13px]"
        >
          <ChevronDown
            size={14}
            className={`shrink-0 text-[var(--cat-ink-3)] transition-transform ${open ? '' : '-rotate-90'}`}
          />
          <span className="font-semibold text-[var(--cat-ink)] tabular-nums">{facet.count}</span>
          <span className="min-w-0 text-[var(--cat-ink)]">
            {facet.count === 1 ? 'page has' : 'pages have'} {facet.label}
          </span>
        </button>
        {actionId && (
          <TransitionLink
            href={brandPath(`tasks/${String(actionId)}`)}
            className="shrink-0 text-[12.5px] text-[var(--cat-ink-2)] underline decoration-dashed underline-offset-4 hover:text-[var(--cat-ink)]"
          >
            How to fix
          </TransitionLink>
        )}
      </div>
      {open && <PageLinks urls={urls} />}
    </li>
  )
}

interface SeveritySectionProps {
  severity: Facet['severity']
  title: string
  facets: Facet[]
  pages: Map<string, string[]>
  crawl: CodoseoCrawl
}

function SeveritySection({
  severity,
  title,
  facets,
  pages,
  crawl,
}: SeveritySectionProps): JSX.Element | null {
  const rows = facets.filter(f => f.severity === severity)
  if (rows.length === 0 || !severity) return null
  return (
    <section className="overflow-hidden rounded-md border border-[var(--cat-border)]">
      <h3
        className="border-b-2 px-3 py-2.5 text-[14px] font-semibold text-[var(--cat-ink)]"
        style={{ borderColor: severityColor(severity) }}
      >
        {title} ({rows.length})
      </h3>
      <ul>
        {rows.map(f => (
          <IssueRow
            key={f.value}
            facet={f}
            urls={pages.get(f.value) ?? []}
            actionId={crawl.checks[f.value]?.action_id}
          />
        ))}
      </ul>
    </section>
  )
}

/** Issue-first view of the crawl: errors, warnings and notices, each with its full page list. */
export function SiteAuditIssueList({ crawl }: { crawl: CodoseoCrawl }): JSX.Element {
  const facets = useMemo(() => issueFacets(crawl), [crawl])
  const pages = useMemo(() => pagesByIssue(crawl), [crawl])
  if (facets.length === 0) {
    return (
      <p className="py-6 text-center text-[12.5px] text-[var(--cat-ink-3)]">
        No issues found on the crawled pages.
      </p>
    )
  }
  return (
    <div className="flex flex-col gap-4">
      {SECTIONS.map(({ severity, title }) => (
        <SeveritySection
          key={severity}
          severity={severity}
          title={title}
          facets={facets}
          pages={pages}
          crawl={crawl}
        />
      ))}
    </div>
  )
}
