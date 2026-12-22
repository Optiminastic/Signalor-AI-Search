'use client'

import { studioErrorMessage, useCheckLive } from '@/hooks/useContentStudio'
import type { Publication } from '@/lib/api/content-studio'
import { ExternalLink, Loader2 } from '@/lib/icons'

import { PUB_STATUS, editLabel, publicationSummary } from './publish-labels'

interface PublicationRowProps {
  slug: string
  publication: Publication
  showTitle?: boolean
}

const LINK =
  'inline-flex items-center gap-1 text-[12.5px] font-medium text-[#e04a3d] hover:underline'

function liveText(ok: boolean | null): string {
  if (ok === null) return ''
  return ok ? 'Page is live' : "Page didn't load yet"
}

function LiveCheck({
  slug,
  publication,
}: {
  slug: string
  publication: Publication
}): JSX.Element | null {
  const check = useCheckLive(slug)
  if (
    publication.status !== 'done' ||
    publication.mode === 'draft' ||
    publication.platform === 'github'
  )
    return null
  const result = liveText(publication.live_ok)
  return (
    <span className="inline-flex items-center gap-2 text-[12.5px] text-[var(--cat-ink-3)]">
      <button
        type="button"
        disabled={check.isPending}
        onClick={() => check.mutate(publication.id)}
        className="cursor-pointer font-medium text-[var(--cat-ink-2)] hover:text-[var(--cat-ink)] disabled:opacity-50"
      >
        {check.isPending ? <Loader2 size={12} className="animate-spin" /> : 'Check live'}
      </button>
      {check.isError ? studioErrorMessage(check.error) : result}
    </span>
  )
}

/** One send: where and how, its status, links and the live check. */
export function PublicationRow({
  slug,
  publication: p,
  showTitle,
}: PublicationRowProps): JSX.Element {
  const status = PUB_STATUS[p.status]
  return (
    <div className="flex flex-col gap-1 border-b border-[var(--cat-border)] py-2.5 last:border-b-0">
      <div className="flex items-center justify-between gap-2">
        <span className="min-w-0 truncate text-[13px] font-medium text-[var(--cat-ink)]">
          {showTitle ? p.title : publicationSummary(p)}
        </span>
        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-[11.5px] font-medium ${status.cls}`}
        >
          {status.label}
        </span>
      </div>
      {showTitle ? (
        <span className="text-[12px] text-[var(--cat-ink-3)]">{publicationSummary(p)}</span>
      ) : null}
      {p.error ? <span className="text-[12px] text-[#e04a3d]">{p.error}</span> : null}
      <div className="flex flex-wrap items-center gap-3">
        {p.url && p.platform !== 'github' ? (
          <a href={p.url} target="_blank" rel="noopener noreferrer" className={LINK}>
            View <ExternalLink size={12} />
          </a>
        ) : null}
        {p.edit_url ? (
          <a href={p.edit_url} target="_blank" rel="noopener noreferrer" className={LINK}>
            {editLabel(p)} <ExternalLink size={12} />
          </a>
        ) : null}
        <LiveCheck slug={slug} publication={p} />
      </div>
    </div>
  )
}
