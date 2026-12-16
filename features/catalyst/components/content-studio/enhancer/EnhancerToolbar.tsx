'use client'

import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import type { PageSectionAudit } from '@/lib/api/content-sections'
import { Download, Sparkles } from '@/lib/icons'

import { scoreWithApplied, sectionsCsv } from './section-math'
import type { PageSectionsState } from './usePageSections'
import { WireframeUpload } from './WireframeUpload'

interface EnhancerToolbarProps {
  state: PageSectionsState
  onApplyAll: () => void
  canApply: boolean
}

interface AuditActionsProps {
  audit: PageSectionAudit
  applied: ReadonlySet<number>
  onApplyAll: () => void
  canApply: boolean
}

const OUTLINE =
  'inline-flex h-[34px] items-center gap-1.5 rounded-lg border border-[var(--cat-control-border)] px-3 text-[12px] font-medium text-[var(--cat-ink)] hover:bg-[var(--cat-hover)] disabled:opacity-50'

function downloadCsv(name: string, csv: string): void {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  link.download = name
  link.click()
  URL.revokeObjectURL(link.href)
}

function pageLabel(path: string, title: string, score: number | null): string {
  const name = title ? `${path || '/'} · ${title}` : path || '/'
  return score === null ? name : `${name} (${score}/100)`
}

function scanLabel(state: PageSectionsState): string {
  if (state.scanning) return 'Scanning…'
  return state.audit ? 'Rescan page' : 'Scan page with agent'
}

function PagePicker({ state }: { state: PageSectionsState }): JSX.Element {
  const knownUrl = state.pages.some(p => p.url === state.url)
  return (
    <>
      <label className="sr-only" htmlFor="enhancer-page">
        Page to enhance
      </label>
      <select
        id="enhancer-page"
        value={state.url}
        onChange={e => state.setUrl(e.target.value)}
        className="h-[34px] min-w-0 flex-1 rounded-lg border border-[var(--cat-control-border)] bg-[var(--cat-card)] px-3 text-[13px] text-[var(--cat-ink)]"
      >
        {!knownUrl && state.url && <option value={state.url}>{state.url}</option>}
        {state.pages.map(p => (
          <option key={p.url} value={p.url}>
            {pageLabel(p.path, p.title, p.score)}
          </option>
        ))}
      </select>
    </>
  )
}

function AuditActions({ audit, applied, onApplyAll, canApply }: AuditActionsProps): JSX.Element {
  const withRewrites = audit.sections.filter(s => s.edits.length > 0)
  const appliedCount = withRewrites.filter(s => applied.has(s.index)).length
  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      <span className="inline-flex h-[34px] items-center rounded-lg border border-[var(--cat-control-border)] px-3 text-[12px] font-semibold text-[var(--cat-ink)]">
        Page score:&nbsp;<span className="text-[#e04a3d]">{scoreWithApplied(audit, applied)}</span>
        /100
      </span>
      <button
        type="button"
        className={OUTLINE}
        onClick={() => downloadCsv('page-sections.csv', sectionsCsv(audit))}
      >
        <Download size={13} />
        Export CSV
      </button>
      <button
        type="button"
        className={OUTLINE}
        onClick={onApplyAll}
        disabled={!canApply || appliedCount === withRewrites.length}
      >
        Apply all ({appliedCount}/{withRewrites.length})
      </button>
    </div>
  )
}

/** Page picker, scan, score, CSV export, Apply All and the wireframe upload, above the sections. */
export function EnhancerToolbar({
  state,
  onApplyAll,
  canApply,
}: EnhancerToolbarProps): JSX.Element {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-4">
      <div className="flex flex-wrap items-center gap-2">
        <PagePicker state={state} />
        <PrimaryButton icon={Sparkles} onClick={state.scan} disabled={!state.url || state.scanning}>
          {scanLabel(state)}
        </PrimaryButton>
      </div>
      {state.audit && (
        <AuditActions
          audit={state.audit}
          applied={state.applied}
          onApplyAll={onApplyAll}
          canApply={canApply}
        />
      )}
      <WireframeUpload />
    </div>
  )
}
