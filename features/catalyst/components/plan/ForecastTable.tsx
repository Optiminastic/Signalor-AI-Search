import { DeliverableRow, type RowActions } from '@/features/catalyst/components/plan/DeliverableRow'
import type { Deliverable, PillarLags } from '@/features/catalyst/plan/plan-types'
import {
  filterDeliverables,
  PLAN_FILTERS,
  type PlanFilter,
} from '@/features/catalyst/plan/plan-view-model'

const TH =
  'px-4 py-2.5 text-left text-[11px] font-semibold tracking-[0.06em] text-[var(--cat-ink-3)] uppercase'

interface ForecastTableProps {
  deliverables: Deliverable[]
  lags: PillarLags
  filter: PlanFilter
  onFilter: (filter: PlanFilter) => void
  actions: RowActions
}

function FilterChips({
  filter,
  onFilter,
}: {
  filter: PlanFilter
  onFilter: (f: PlanFilter) => void
}): JSX.Element {
  return (
    <div role="radiogroup" aria-label="Filter deliverables" className="flex flex-wrap gap-1">
      {PLAN_FILTERS.map(f => {
        const on = f.value === filter
        return (
          <button
            key={f.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onFilter(f.value)}
            className={`h-7 rounded-md px-2.5 text-[12.5px] font-medium transition-colors ${
              on
                ? 'bg-[var(--cat-ink)] text-[var(--cat-card)]'
                : 'text-[var(--cat-ink-2)] hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)]'
            }`}
          >
            {f.label}
          </button>
        )
      })}
    </div>
  )
}

interface RowsProps {
  rows: Deliverable[]
  lags: PillarLags
  actions: RowActions
}

/** The deliverables table: header and a row each. */
function Rows({ rows, lags, actions }: RowsProps): JSX.Element {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[820px]">
        <thead>
          <tr>
            <th className={`${TH} w-[34%]`}>Deliverable</th>
            <th className={TH}>3-timestamp forecast timeline</th>
            <th className={`${TH} w-[16%]`}>Status</th>
            <th className={`${TH} w-[10%] text-right`}>Action</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(d => (
            <DeliverableRow key={d.id} deliverable={d} lags={lags} actions={actions} />
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** The Smart Forecast: filters, then a row per deliverable with its timeline and action. */
export function ForecastTable({
  deliverables,
  lags,
  filter,
  onFilter,
  actions,
}: ForecastTableProps): JSX.Element {
  const rows = filterDeliverables(deliverables, filter)
  return (
    <div className="flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--cat-card-border)] px-4 py-3">
        <FilterChips filter={filter} onFilter={onFilter} />
        {filter !== 'all' && (
          <span className="text-[12px] text-[var(--cat-ink-3)] tabular-nums">
            Showing {rows.length} of {deliverables.length}
          </span>
        )}
      </div>
      {rows.length === 0 ? (
        <p className="px-4 py-10 text-center text-[13px] text-[var(--cat-ink-3)]">
          No deliverables in this view.
        </p>
      ) : (
        <Rows rows={rows} lags={lags} actions={actions} />
      )}
    </div>
  )
}
