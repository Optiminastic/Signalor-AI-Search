import { UnlockButton } from '@/features/catalyst/components/access/UnlockButton'
import { Lock } from '@/lib/icons'

interface LockedCardProps {
  label: string
}

/** Stands in for a section an unpaid account cannot open at all. */
export function LockedCard({ label }: LockedCardProps): JSX.Element {
  return (
    <section
      role="note"
      className="flex min-h-[260px] flex-1 flex-col items-center justify-center gap-3 rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-8 text-center"
    >
      <span className="grid size-10 place-items-center rounded-full bg-[var(--cat-hover)]">
        <Lock className="size-[18px] text-[var(--cat-ink-2)]" />
      </span>
      <h2 className="text-[15px] font-semibold text-[var(--cat-ink)]">{label} is locked</h2>
      <p className="max-w-[340px] text-[12.5px] text-[var(--cat-ink-3)]">
        Choose a plan to open it. Your analysis stays saved while you decide.
      </p>
      <UnlockButton label={label} />
    </section>
  )
}
