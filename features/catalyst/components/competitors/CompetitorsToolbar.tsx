import { AddCompetitorMenu } from '@/features/catalyst/components/competitors/AddCompetitorMenu'
import {
  SCORE_OPTIONS,
  TYPE_OPTIONS,
  type CompetitorFilters,
} from '@/features/catalyst/components/competitors/competitor-filters'
import { ToolbarSelect } from '@/features/catalyst/components/ToolbarSelect'
import { Search } from '@/lib/icons'

interface CompetitorsToolbarProps {
  filters: CompetitorFilters
  onChange: (filters: CompetitorFilters) => void
}

export function CompetitorsToolbar({ filters, onChange }: CompetitorsToolbarProps): JSX.Element {
  return (
    <div className="ml-auto flex flex-wrap items-center gap-2">
      <div className="relative min-w-[200px]">
        <Search
          size={16}
          className="absolute top-1/2 left-3 -translate-y-1/2 text-[var(--cat-ink-3)]"
        />
        <input
          type="search"
          aria-label="Search competitors"
          placeholder="Search competitors..."
          value={filters.query}
          onChange={e => onChange({ ...filters, query: e.target.value })}
          className="h-[34px] w-full rounded-md border border-[var(--cat-border)] bg-[var(--cat-card)] pr-3 pl-9 text-[13px] text-[var(--cat-ink)] placeholder:text-[var(--cat-ink-3)] focus:border-[#e04a3d] focus:outline-none"
        />
      </div>
      <ToolbarSelect
        label="Competitor type"
        value={filters.type}
        options={TYPE_OPTIONS}
        onChange={type => onChange({ ...filters, type })}
      />
      <ToolbarSelect
        label="Score range"
        value={filters.score}
        options={SCORE_OPTIONS}
        onChange={score => onChange({ ...filters, score })}
      />
      <AddCompetitorMenu />
    </div>
  )
}
