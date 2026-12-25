import { Check } from 'lucide-react'

import {
  completeness,
  type CheckItem,
} from '@/features/catalyst/components/agent-page/business/business-model'
import { countOf, share } from '@/features/catalyst/components/agent-page/charts/chart-model'
import { ChartCard } from '@/features/catalyst/components/agent-page/charts/ChartCard'
import { SplitTicks } from '@/features/catalyst/components/agent-page/charts/SplitTicks'
import { GREEN, YELLOW } from '@/features/catalyst/constants'

interface ListingCompletenessProps {
  title: string
  note: string
  items: CheckItem[]
  /** What a detail that is not filled in is called, e.g. "to add". */
  missingWord: string
}

/** Ticks drawn per detail, so each filled detail lights the same number of ticks. */
const TICKS_PER_ITEM = 5
/** How strongly a mark's colour tints its own background. */
const MARK_TINT = 18

function Mark({ done }: { done: boolean }): JSX.Element {
  const color = done ? GREEN : YELLOW
  return (
    <span
      aria-hidden
      className="grid size-4 shrink-0 place-items-center rounded-full border"
      style={{
        color,
        borderColor: color,
        background: `color-mix(in srgb, ${color} ${String(MARK_TINT)}%, transparent)`,
      }}
    >
      {done && <Check size={10} strokeWidth={3} />}
    </span>
  )
}

interface DetailProps {
  item: CheckItem
  missingWord: string
}

function Detail({ item, missingWord }: DetailProps): JSX.Element {
  return (
    <li className="flex items-center gap-2 text-[12.5px]">
      <Mark done={item.done} />
      <span className={item.done ? 'text-[var(--cat-ink-2)]' : 'font-medium text-[var(--cat-ink)]'}>
        {item.label}
      </span>
      {!item.done && <span className="text-[11.5px] text-[var(--cat-ink-3)]">{missingWord}</span>}
    </li>
  )
}

/** How complete a listing is: a tick meter, the percentage, and each detail ticked or not. */
export function ListingCompleteness(props: ListingCompletenessProps): JSX.Element {
  const { title, note, items, missingWord } = props
  const slices = completeness(items)
  const aside = (
    <p className="shrink-0 text-[13px] text-[var(--cat-ink-2)]">
      <span className="text-[22px] font-bold tracking-tight text-[var(--cat-ink)] tabular-nums">
        {share(slices[0], slices)}%
      </span>{' '}
      complete
    </p>
  )
  return (
    <ChartCard title={title} note={note} aside={aside}>
      <SplitTicks slices={slices} ticks={items.length * TICKS_PER_ITEM} />
      <p className="mt-2 text-[11.5px] text-[var(--cat-ink-3)]">
        {countOf(slices, 'done')} of {items.length} details filled in
      </p>
      <ul className="mt-3 grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
        {items.map(item => (
          <Detail key={item.key} item={item} missingWord={missingWord} />
        ))}
      </ul>
    </ChartCard>
  )
}
