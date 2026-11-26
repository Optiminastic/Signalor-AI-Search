interface OverviewStatProps {
  value: string
  caption: string
  /** Text colour class for the value; the page's ink when omitted. */
  tone?: string
}

/** A big number over a muted caption, as in the Overview cards' stat rows. */
export function OverviewStat({
  value,
  caption,
  tone = 'text-[var(--cat-ink)]',
}: OverviewStatProps): JSX.Element {
  return (
    <div className="min-w-0">
      <p className={`text-[22px] leading-none font-semibold tracking-tight tabular-nums ${tone}`}>
        {value}
      </p>
      <p className="mt-1.5 truncate text-[12px] text-[var(--cat-ink-3)]">{caption}</p>
    </div>
  )
}
