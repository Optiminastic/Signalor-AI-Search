interface PlaceChipProps {
  side: 'you' | 'rival'
  /** The brand's place in the answer; null when it isn't named. */
  place: number | null
  name: string
}

const TINT = {
  you: 'bg-[rgba(224,74,61,0.14)] text-[#a3271b] dark:text-[#ff9a90]',
  rival: 'bg-[rgba(47,107,216,0.14)] text-[#1f4fa8] dark:text-[#8ab4ff]',
}

/** Where a brand comes in one answer, in its colour. */
export function PlaceChip({ side, place, name }: PlaceChipProps): JSX.Element {
  const text = place === null ? `${name}: not named` : `${name}: #${place}`
  return (
    <span
      title={text}
      className={`inline-flex h-6 min-w-8 items-center justify-center rounded-md px-1.5 text-[12px] font-semibold tabular-nums ${
        place === null ? 'bg-[var(--cat-track)] text-[var(--cat-ink-3)]' : TINT[side]
      }`}
    >
      <span aria-hidden>{place === null ? '–' : `#${place}`}</span>
      <span className="sr-only">{text}</span>
    </span>
  )
}
