'use client'

import type { PageSectionAudit } from '@/lib/api/content-sections'
import { Download } from '@/lib/icons'

import { choicesCsv, type ChoiceLookup } from './edit-choices'
import { scoreWithApplied } from './section-math'

interface AuditActionsProps {
  audit: PageSectionAudit
  applied: ReadonlySet<number>
  lookup: ChoiceLookup
  /** Accepted changes not yet applied, across the page. */
  accepted: number
  /** False while the site isn't connected, or on an earlier scan. */
  canApply: boolean
  onReviewAll: () => void
}

const OUTLINE =
  'inline-flex h-[30px] items-center gap-1.5 rounded-lg border border-[var(--cat-control-border)] px-2.5 text-[12px] font-medium text-[var(--cat-ink)] hover:bg-[var(--cat-hover)] disabled:cursor-not-allowed disabled:opacity-45'

function downloadCsv(name: string, csv: string): void {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  link.download = name
  link.click()
  URL.revokeObjectURL(link.href)
}

function fileName(url: string): string {
  const path = url
    .replace(/^https?:\/\/[^/]+/, '')
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-|-$/g, '')
  return `page-changes-${path || 'home'}.csv`
}

/** Page score, the CSV of every change with your decisions, and applying all accepted ones. */
export function AuditActions(props: AuditActionsProps): JSX.Element {
  const { audit, applied, lookup, accepted, canApply, onReviewAll } = props
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-auto text-[12.5px] text-[var(--cat-ink-2)]">
        Page score{' '}
        <span className="font-semibold text-[#c53f34] tabular-nums">
          {scoreWithApplied(audit, applied)}
        </span>
        <span className="text-[var(--cat-ink-3)]">/100</span>
      </span>
      <button
        type="button"
        className={OUTLINE}
        title="Every suggested change with your decision, the text that would go on the page and what it adds"
        onClick={() => downloadCsv(fileName(audit.url), choicesCsv(audit, lookup))}
      >
        <Download size={12} />
        Export CSV
      </button>
      <button
        type="button"
        className={OUTLINE}
        onClick={onReviewAll}
        disabled={!canApply || accepted === 0}
        title={accepted === 0 ? 'Accept changes first; only accepted ones are applied' : undefined}
      >
        Review &amp; apply accepted ({accepted})
      </button>
    </div>
  )
}
