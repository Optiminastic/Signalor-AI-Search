'use client'

import type { PageFinding } from '@/lib/api/content-sections'
import { Check, ListChecks } from '@/lib/icons'

import { usePageFindings } from './usePageFindings'

interface PageFindingsProps {
  url: string
  /** True once a rewrite has been applied to this page, so the findings can be closed. */
  applied: boolean
}

interface FindingListProps {
  findings: PageFinding[]
  markDone: (actionIds: number[]) => void
  marking: boolean
}

function FindingList({ findings, markDone, marking }: FindingListProps): JSX.Element {
  return (
    <ul className="mt-3 flex flex-col gap-2">
      {findings.map(f => (
        <li key={f.action_id} className="flex items-start justify-between gap-3 text-[12.5px]">
          <div className="min-w-0">
            <p className="font-medium text-[var(--cat-ink)]">{f.title}</p>
            {f.description && (
              <p className="line-clamp-2 text-[var(--cat-ink-3)]" title={f.description}>
                {f.description}
              </p>
            )}
          </div>
          <button
            type="button"
            disabled={marking}
            onClick={() => markDone([f.action_id])}
            className="shrink-0 cursor-pointer text-[12px] font-medium text-[var(--cat-ink-2)] hover:text-[var(--cat-ink)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Mark done
          </button>
        </li>
      ))}
    </ul>
  )
}

/** "Open actions for this page": what the site analysis found here, fixed by the same scan. */
export function PageFindings({ url, applied }: PageFindingsProps): JSX.Element | null {
  const { findings, markDone, marking, error } = usePageFindings(url)
  if (findings.length === 0) return null
  return (
    <section className="rounded-xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-[13px] font-semibold text-[var(--cat-ink)]">
          <ListChecks size={15} />
          Open actions for this page ({findings.length})
        </h3>
        {applied && (
          <button
            type="button"
            disabled={marking}
            onClick={() => markDone(findings.map(f => f.action_id))}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-[var(--cat-border)] px-3 text-[12px] font-medium text-[var(--cat-ink)] hover:bg-[var(--cat-hover)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Check size={13} />
            Mark all done
          </button>
        )}
      </div>
      <p className="mt-1 text-[12px] text-[var(--cat-ink-3)]">
        Found by the site analysis. Scanning the page asks the agent to fix these too.
      </p>
      <FindingList findings={findings} markDone={markDone} marking={marking} />
      {error && <p className="mt-2 text-[12px] text-[#b45309]">{error}</p>}
    </section>
  )
}
