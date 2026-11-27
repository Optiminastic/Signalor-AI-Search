import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { ArrowUp, Download, Plus } from '@/lib/icons'

/** Outline control, same height and look as the Overview's Export button. */
export const PLAN_OUTLINE_BUTTON =
  'inline-flex h-[34px] items-center gap-1.5 rounded-lg border border-[var(--cat-control-border)] bg-[var(--cat-card)] px-3 text-[13px] font-medium text-[var(--cat-ink)] transition-colors hover:bg-[var(--cat-hover)] disabled:cursor-not-allowed disabled:opacity-50'

/** Shown on the buttons wired up in the next steps of the Plan build. */
const NEXT_STEP = 'Available in the next step of the Plan build'

interface PlanHeaderProps {
  onAdd: () => void
}

/** Title, what the plan is, the sample-data tag, and the plan's actions. */
export function PlanHeader({ onAdd }: PlanHeaderProps): JSX.Element {
  return (
    <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 pt-1">
      <div className="min-w-0">
        <div className="flex items-center gap-2.5">
          <h1 className="text-[20px] font-semibold tracking-tight text-[var(--cat-ink)]">Plan</h1>
          <span className="rounded-md bg-[var(--cat-hover)] px-1.5 py-0.5 text-[11px] font-semibold text-[var(--cat-ink-2)]">
            Sample data
          </span>
        </div>
        <p className="mt-0.5 text-[12.5px] text-[var(--cat-ink-3)]">
          30-60-90 Day SEO, AEO & GEO Roadmap · Forecasted by client turnaround lag
        </p>
      </div>
      <div className="flex items-center gap-2">
        <button type="button" className={PLAN_OUTLINE_BUTTON} disabled title={NEXT_STEP}>
          <ArrowUp size={14} strokeWidth={2} />
          Import
        </button>
        <button type="button" className={PLAN_OUTLINE_BUTTON} disabled title={NEXT_STEP}>
          <Download size={14} strokeWidth={2} />
          Export
        </button>
        <PrimaryButton icon={Plus} onClick={onAdd}>
          Add Deliverable
        </PrimaryButton>
      </div>
    </header>
  )
}
