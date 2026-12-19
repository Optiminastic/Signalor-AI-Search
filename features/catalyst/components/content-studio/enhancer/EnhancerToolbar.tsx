'use client'

import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { Sparkles } from '@/lib/icons'

import { PagePicker } from './PagePicker'
import type { PageSectionsState } from './usePageSections'
import { WireframeUpload } from './WireframeUpload'

interface EnhancerToolbarProps {
  state: PageSectionsState
}

function scanLabel(state: PageSectionsState): string {
  if (state.scanning) return 'Scanning…'
  return state.audit ? 'Rescan page' : 'Scan page with agent'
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
