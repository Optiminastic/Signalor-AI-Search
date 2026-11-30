'use client'

import { CopyButton } from '@/features/catalyst/components/CopyButton'
import { ServerSetup } from '@/features/catalyst/components/outcomes/ServerSetup'
import { TrackerInstall } from '@/features/catalyst/components/outcomes/TrackerInstall'
import { PLAN_CARD } from '@/features/catalyst/components/plan/plan-styles'
import { useTrackerSetup } from '@/hooks/useTrackerSetup'

/** "Waiting for first visit" until the script reports in. */
function Status({ receiving }: { receiving: boolean }): JSX.Element {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11.5px] font-medium ${
        receiving
          ? 'bg-[#e7f6ec] text-[#15803d] dark:bg-[#15291d] dark:text-[#4ade80]'
          : 'bg-[var(--cat-hover)] text-[var(--cat-ink-2)]'
      }`}
    >
      <span
        aria-hidden
        className={`size-1.5 rounded-full ${receiving ? 'bg-current' : 'animate-pulse bg-[var(--cat-ink-3)]'}`}
      />
      {receiving ? 'Receiving visits' : 'Waiting for first visit…'}
    </span>
  )
}

/**
 * Shown on Outcomes until the brand's tracker sends its first visit: the snippet to
 * paste, and a one-click install through the GitHub Agent. Hidden once receiving.
 */
export function TrackerSetupCard(): JSX.Element | null {
  const setup = useTrackerSetup()
  const s = setup.settings
  if (!s || s.receiving) return null
  return (
    <section aria-label="Track visits" className={`${PLAN_CARD} flex flex-col gap-3 p-4`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-[14px] font-semibold text-[var(--cat-ink)]">
            See the visits each action sends
          </h3>
          <p className="mt-0.5 text-[12.5px] text-[var(--cat-ink-3)]">
            Add this line to your site. No cookies, no personal data; Do Not Track is respected.
          </p>
        </div>
        <Status receiving={s.receiving} />
      </div>
      <div className="flex items-center gap-2 rounded-lg border border-[var(--cat-card-border)] bg-[var(--cat-hover)]/40 p-2 pl-3">
        <code
          className="min-w-0 flex-1 truncate font-mono text-[12px] text-[var(--cat-ink)]"
          title={s.script_tag}
        >
          {s.script_tag}
        </code>
        <CopyButton text={s.script_tag} label="Copy" />
      </div>
      <TrackerInstall setup={setup} />
      <ServerSetup settings={s} />
    </section>
  )
}
