import { GREEN, NEG, YELLOW } from '@/features/catalyst/constants'

const LOW_MAX = 3
const MEDIUM_MAX = 10

function colorOf(score: number): string {
  if (score <= LOW_MAX) return GREEN
  return score <= MEDIUM_MAX ? YELLOW : NEG
}

/** "3%" with a green, yellow or red dot; "Not known" when nobody has measured it. */
export function SpamScore({ score }: { score: number | null }): JSX.Element {
  if (score === null) return <span className="text-[var(--cat-ink-3)]">Not known</span>
  return (
    <span className="inline-flex items-center gap-1.5 align-top font-semibold tabular-nums">
      <span
        className="size-[7px] rounded-full"
        style={{ background: colorOf(score) }}
        aria-hidden
      />
      {score}%
    </span>
  )
}
