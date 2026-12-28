import { basedOnLine } from '@/features/catalyst/competitor-analysis'
import { ToolbarSelect } from '@/features/catalyst/components/ToolbarSelect'
import { engineLabel } from '@/features/catalyst/engine-logos'
import { ENGINE_ORDER } from '@/features/catalyst/prompt-trend'
import type { BasedOn, CompareFilter } from '@/lib/api/competitor-analysis'

const RANGES = [30, 90, 365].map(days => ({
  value: String(days),
  label: days === 365 ? 'Last 12 months' : `Last ${days} days`,
}))
const ENGINES = [
  { value: '', label: 'All AI engines' },
  ...ENGINE_ORDER.map(engine => ({ value: engine, label: engineLabel(engine) })),
]

interface CompareFiltersProps {
  based: BasedOn
  filter: CompareFilter
  onChange: (filter: CompareFilter) => void
}

/** Which answers are counted: what they are, and filters by engine and period. */
export function CompareFilters({ based, filter, onChange }: CompareFiltersProps): JSX.Element {
  return (
    <>
      <p className="text-[12.5px] text-[var(--cat-ink-3)] tabular-nums">{basedOnLine(based)}</p>
      <ToolbarSelect
        label="AI engine"
        value={filter.engine}
        options={ENGINES}
        onChange={engine => onChange({ ...filter, engine })}
      />
      <ToolbarSelect
        label="Period"
        value={String(filter.days)}
        options={RANGES}
        onChange={days => onChange({ ...filter, days: Number(days) })}
      />
    </>
  )
}
