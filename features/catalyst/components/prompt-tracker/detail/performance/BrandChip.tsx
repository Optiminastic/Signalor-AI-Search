interface BrandChipProps {
  name: string
  color: string
  isBrand: boolean
}

/** A brand's name with its colour; yours is tinted. */
export function BrandChip({ name, color, isBrand }: BrandChipProps): JSX.Element {
  const look = isBrand
    ? 'border-[#e04a3d]/40 bg-[#e04a3d]/10 font-semibold'
    : 'border-[var(--cat-card-border)]'
  return (
    <span
      title={name}
      className={`inline-flex max-w-[150px] min-w-0 items-center gap-1.5 rounded-lg border px-2 py-1 text-[12px] text-[var(--cat-ink)] ${look}`}
    >
      <span aria-hidden className="h-2 w-2 shrink-0 rounded-full" style={{ background: color }} />
      <span className="truncate">{name}</span>
    </span>
  )
}
