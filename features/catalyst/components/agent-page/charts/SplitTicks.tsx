import { total, type Slice } from '@/features/catalyst/components/agent-page/charts/chart-model'

interface SplitTicksProps {
  slices: Slice[]
  ticks?: number
}

/** Which slice each tick belongs to: ticks are handed out in order, by each slice's share. */
function tickColors(slices: Slice[], ticks: number): string[] {
  const all = total(slices)
  if (all === 0) return []
  const colors: string[] = []
  let counted = 0
  for (const slice of slices) {
    counted += slice.count
    const upTo = Math.round((counted / all) * ticks)
    while (colors.length < upTo) colors.push(slice.color)
  }
  return colors
}

/** The dashboard's tick meter, with each tick in the colour of the state it stands for. */
export function SplitTicks({ slices, ticks = 60 }: SplitTicksProps): JSX.Element {
  const colors = tickColors(slices, ticks)
  return (
    <div className="flex items-center gap-[2px]" aria-hidden>
      {Array.from({ length: ticks }, (_, index) => (
        <span
          key={index}
          className="h-5 min-w-[3px] flex-1 rounded-[1px]"
          style={{ background: colors[index] ?? 'var(--cat-hover)' }}
        />
      ))}
    </div>
  )
}
