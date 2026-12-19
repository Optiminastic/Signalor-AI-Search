'use client'

import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { ChevronDown, Globe, Sparkles } from '@/lib/icons'

import type { PageSectionsState } from './usePageSections'
import { WireframeUpload } from './WireframeUpload'

interface EnhancerToolbarProps {
  state: PageSectionsState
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
    <div className="relative flex h-[38px] min-w-0 flex-1 items-center rounded-lg border border-[var(--cat-control-border)] bg-[var(--cat-card)] focus-within:border-[#e04a3d] focus-within:ring-2 focus-within:ring-[#e04a3d]/15">
      <Globe size={14} className="pointer-events-none absolute left-3 text-[var(--cat-ink-3)]" />
      <label className="sr-only" htmlFor="enhancer-page">
        Page to enhance
      </label>
      <select
        id="enhancer-page"
        value={state.url}
        onChange={e => state.setUrl(e.target.value)}
        className="h-full min-w-0 flex-1 cursor-pointer appearance-none truncate bg-transparent pr-24 pl-9 text-[13px] text-[var(--cat-ink)] outline-none"
      >
        {!knownUrl && state.url && <option value={state.url}>{state.url}</option>}
        {state.pages.map(p => (
          <option key={p.url} value={p.url}>
            {pageLabel(p.path, p.title, p.score)}
          </option>
        ))}
      </select>
      <span className="pointer-events-none absolute right-3 flex items-center gap-2">
        <span className="inline-flex h-[22px] items-center gap-1.5 rounded-md bg-[var(--cat-hover)] px-2 text-[11.5px] text-[var(--cat-ink-2)]">
          <span className="size-1.5 rounded-full bg-[#1e8a5c]" aria-hidden />
          Live
        </span>
        <ChevronDown size={14} className="text-[var(--cat-ink-3)]" />
      </span>
    </div>
  )
}

/** Page picker, the wireframe upload and scan, above the preview. */
export function EnhancerToolbar({ state }: EnhancerToolbarProps): JSX.Element {
  const count = state.pages.length
  return (
    <div className="flex flex-col gap-2.5 rounded-xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-4">
      <div className="flex flex-wrap items-center gap-2">
        <PagePicker state={state} />
        <WireframeUpload />
        <PrimaryButton icon={Sparkles} onClick={state.scan} disabled={!state.url || state.scanning}>
          {scanLabel(state)}
        </PrimaryButton>
      </div>
      <p className="text-[12px] text-[var(--cat-ink-3)]">
        {count > 1 ? `${count} pages on your site. ` : ''}
        For pages not live yet, use Excel wireframe with a Section and a Copy column; only the copy
        changes, your layout and formatting stay as they are.
      </p>
    </div>
  )
}
