import { LINK } from '@/features/catalyst/components/prompt-tracker/detail/performance/link-class'

interface ShowMoreProps {
  total: number
  /** Rows shown before asking for the rest. */
  first: number
  /** What the rows are, in plural. */
  noun: string
  open: boolean
  onToggle: () => void
}

/** "Show all 24 pages" under a shortened table; nothing when every row is already shown. */
export function ShowMore({
  total,
  first,
  noun,
  open,
  onToggle,
}: ShowMoreProps): JSX.Element | null {
  if (total <= first) return null
  return (
    <button
      type="button"
      aria-expanded={open}
      className={`mt-3 self-start ${LINK}`}
      onClick={onToggle}
    >
      {open ? 'Show fewer' : `Show all ${total} ${noun}`}
    </button>
  )
}
