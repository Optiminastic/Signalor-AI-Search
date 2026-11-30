import { PLAN_OUTLINE_BUTTON } from '@/features/catalyst/components/plan/plan-styles'
import { ArrowUpRight, CheckCircle2, X } from '@/lib/icons'

interface BulkBarProps {
  selected: number
  canShare: number
  canVerify: number
  onShare: () => void
  onVerify: () => void
  onClear: () => void
}

interface BulkButtonProps {
  icon: typeof ArrowUpRight
  label: string
  count: number
  onClick: () => void
}

/** Share / Verify, with how many of the selection it applies to; off when none. */
function BulkButton({ icon: Icon, label, count, onClick }: BulkButtonProps): JSX.Element {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={count === 0}
      className={`${PLAN_OUTLINE_BUTTON} h-8 text-[12.5px]`}
    >
      <Icon size={14} strokeWidth={2} />
      {label}
      {count > 0 && ` ${count}`}
    </button>
  )
}

/** Floats over the table while rows are selected: share or verify them in one go. */
export function BulkBar({
  selected,
  canShare,
  canVerify,
  onShare,
  onVerify,
  onClear,
}: BulkBarProps): JSX.Element {
  return (
    <div
      role="toolbar"
      aria-label="Selected deliverables"
      className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 rounded-xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-1.5 pl-3 shadow-[0_8px_24px_rgba(0,0,0,0.12)]"
    >
      <span className="pr-1 text-[12.5px] text-[var(--cat-ink-2)] tabular-nums">
        {selected} Selected
      </span>
      <BulkButton icon={ArrowUpRight} label="Share" count={canShare} onClick={onShare} />
      <BulkButton icon={CheckCircle2} label="Verify" count={canVerify} onClick={onVerify} />
      <button
        type="button"
        onClick={onClear}
        aria-label="Clear selection"
        className="grid size-8 place-items-center rounded-md text-[var(--cat-ink-3)] hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)]"
      >
        <X size={15} />
      </button>
    </div>
  )
}
