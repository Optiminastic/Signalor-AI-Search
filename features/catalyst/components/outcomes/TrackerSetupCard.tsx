'use client'

import { useState } from 'react'

import { NextjsSetup } from '@/features/catalyst/components/outcomes/NextjsSetup'
import { ScriptSetup } from '@/features/catalyst/components/outcomes/ScriptSetup'
import { Segmented } from '@/features/catalyst/components/overview/Segmented'
import { PLAN_CARD } from '@/features/catalyst/components/plan/plan-styles'
import { useTrackerSetup } from '@/hooks/useTrackerSetup'

type SetupPath = 'nextjs' | 'other'

const PATHS: { value: SetupPath; label: string }[] = [
  { value: 'nextjs', label: 'Next.js (recommended)' },
  { value: 'other', label: 'Any other site' },
]

/** Next.js unless the connected repo is known to be something else. */
export function defaultPath(framework: string): SetupPath {
  return framework && framework !== 'nextjs' ? 'other' : 'nextjs'
}

/** "Waiting for first visit" until the tracker reports in. */
function Status(): JSX.Element {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md bg-[var(--cat-hover)] px-2 py-0.5 text-[11.5px] font-medium text-[var(--cat-ink-2)]">
      <span aria-hidden className="size-1.5 animate-pulse rounded-full bg-[var(--cat-ink-3)]" />
      Waiting for first visit…
    </span>
  )
}

/**
 * Shown on Outcomes until the brand's tracker sends its first visit. One path, not
 * both: Next.js sites report from the server; any other site adds the script.
 */
export function TrackerSetupCard(): JSX.Element | null {
  const setup = useTrackerSetup()
  const [chosen, setChosen] = useState<SetupPath | null>(null)
  const s = setup.settings
  if (!s || s.receiving) return null
  const path = chosen ?? defaultPath(setup.framework)
  return (
    <section aria-label="Track visits" className={`${PLAN_CARD} flex flex-col gap-4 p-4`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-[14px] font-semibold text-[var(--cat-ink)]">
            See the visits each action sends
          </h3>
          <p className="mt-0.5 text-[12.5px] text-[var(--cat-ink-3)]">
            Pick how your site is built. You only need one.
          </p>
        </div>
        <Status />
      </div>
      <Segmented label="How your site is built" options={PATHS} value={path} onChange={setChosen} />
      {path === 'nextjs' ? (
        <NextjsSetup settings={s} setup={setup} />
      ) : (
        <ScriptSetup settings={s} />
      )}
    </section>
  )
}
