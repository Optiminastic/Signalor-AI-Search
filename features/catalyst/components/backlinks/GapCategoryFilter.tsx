import {
  ALL_SITES,
  UNSORTED,
  categoryCounts,
  unsortedCount,
  type GapCategoryFilter as Filter,
} from '@/features/catalyst/components/backlinks/gap-categories'
import { DOMAIN_CATEGORIES } from '@/features/catalyst/domain-categories'

interface GapCategoryFilterProps {
  /** Every cited site, those we can place you on and open platforms alike. */
  gaps: { category: string | null }[]
  value: Filter
  onChange: (next: Filter) => void
}

interface ChipProps {
  label: string
  count: number
  selected: boolean
  color?: string
  onSelect: () => void
}

function Chip({ label, count, selected, color, onSelect }: ChipProps): JSX.Element {
  const empty = count === 0 && !selected
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={empty}
      onClick={onSelect}
      className={`flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] font-medium transition-colors ${
        selected
          ? 'border-[var(--cat-ink)] bg-[var(--cat-ink)] text-[var(--cat-card)]'
          : 'border-[var(--cat-border)] text-[var(--cat-ink-2)] hover:bg-[var(--cat-hover)]'
      } ${empty ? 'cursor-default opacity-45 hover:bg-transparent' : ''}`}
    >
      {color && <span className="size-2 rounded-[2px]" style={{ background: color }} />}
      {label}
      <span className="tabular-nums opacity-70">{count}</span>
    </button>
  )
}

/**
 * The cited sites by kind: all 13 categories always, so a brand sees at a glance which
 * kinds of site AI leans on and which it never cites. Empty categories stay visible but
 * cannot be opened.
 */
export function GapCategoryFilter({ gaps, value, onChange }: GapCategoryFilterProps): JSX.Element {
  const unsorted = unsortedCount(gaps)
  return (
    <div role="group" aria-label="Site type" className="mt-3 flex flex-wrap gap-1.5">
      <Chip
        label="All"
        count={gaps.length}
        selected={value === ALL_SITES}
        onSelect={() => onChange(ALL_SITES)}
      />
      {categoryCounts(gaps).map(({ value: category, count }) => (
        <Chip
          key={category}
          label={DOMAIN_CATEGORIES[category].label}
          count={count}
          color={DOMAIN_CATEGORIES[category].color}
          selected={value === category}
          onSelect={() => onChange(category)}
        />
      ))}
      {unsorted > 0 && (
        <Chip
          label="Still sorting"
          count={unsorted}
          selected={value === UNSORTED}
          onSelect={() => onChange(UNSORTED)}
        />
      )}
    </div>
  )
}
