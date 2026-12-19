'use client'

import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { Loader2, Sparkles } from '@/lib/icons'

import type { PageSectionsState } from './usePageSections'

interface ScanPromptProps {
  state: PageSectionsState
  /** Open Actions on this page, waiting for a scan to fix them. */
  actions: number
}

function ActionsWaiting({ count }: { count: number }): JSX.Element | null {
  if (count === 0) return null
  return (
    <p className="text-[12.5px] font-medium text-[#4f46e5] dark:text-[#a5b4fc]">
      {count} {count === 1 ? 'action' : 'actions'} on this page. Scan to fix{' '}
      {count === 1 ? 'it' : 'them'} with the agent.
    </p>
  )
}

const SHELL =
  'flex min-h-0 flex-1 flex-col items-center justify-center gap-3 rounded-xl border bg-[var(--cat-card)] px-6 py-14 text-center'

/** Right column before a scan: what scanning does, and the button; or the scan running. */
export function ScanPrompt({ state, actions }: ScanPromptProps): JSX.Element {
  if (state.scanning) {
    return (
      <div
        className={`${SHELL} border-[var(--cat-card-border)] text-[13px] text-[var(--cat-ink-3)]`}
      >
        <Loader2 className="size-5 animate-spin" />
        <p className="max-w-xs">
          Reading the page and writing each section. This takes about a minute.
        </p>
      </div>
    )
  }
  return (
    <div className={`${SHELL} border-dashed border-[var(--cat-border)]`}>
      <h3 className="text-[15px] font-semibold text-[var(--cat-ink)]">Sections &amp; Structure</h3>
      <ActionsWaiting count={actions} />
      <p className="max-w-sm text-[13px] text-[var(--cat-ink-2)]">
        Scan this page to see its content as sections: what each one is missing for AI answers, and
        a rewrite that keeps its layout.
      </p>
      <PrimaryButton icon={Sparkles} onClick={state.scan} disabled={!state.url}>
        Scan page with agent
      </PrimaryButton>
    </div>
  )
}
