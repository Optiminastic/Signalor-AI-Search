interface ApprovalsHeaderProps {
  /** Drafts waiting for the owner's decision; null while loading. */
  waiting: number | null
}

function WaitingCount({ waiting }: { waiting: number }): JSX.Element {
  if (waiting === 0) {
    return (
      <span className="shrink-0 pt-0.5 text-[12px] whitespace-nowrap text-[var(--cat-ink-3)]">
        Nothing waiting
      </span>
    )
  }
  return (
    <span className="text-primary-ink inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full bg-[#e04a3d]/10 px-2.5 text-[12px] font-semibold whitespace-nowrap tabular-nums">
      <span aria-hidden className="bg-primary size-1.5 rounded-full" />
      {waiting} waiting for you
    </span>
  )
}

/** The Approvals title, what the screen is for, and how many drafts are waiting. */
export function ApprovalsHeader({ waiting }: ApprovalsHeaderProps): JSX.Element {
  return (
    <header className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <h2 className="text-[17px] leading-tight font-semibold text-[var(--cat-ink)]">Approvals</h2>
        <p className="mt-1 text-[13px] leading-snug text-[var(--cat-ink-2)]">
          Review and approve AI-generated content before it is published or sent.
        </p>
      </div>
      {waiting !== null && <WaitingCount waiting={waiting} />}
    </header>
  )
}
