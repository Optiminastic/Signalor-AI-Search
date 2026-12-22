import { BulkBar } from '@/features/catalyst/components/plan/BulkBar'
import { Pager } from '@/features/catalyst/components/plan/Pager'
import { PLAN_TH } from '@/features/catalyst/components/plan/plan-styles'
import { PlanRow, type RowActions } from '@/features/catalyst/components/plan/PlanRow'
import type { PickupWindow } from '@/features/catalyst/plan/plan-forecast'
import { bulkCounts, pageCount, pageRows } from '@/features/catalyst/plan/plan-table'
import type { Deliverable, PillarLags } from '@/features/catalyst/plan/plan-types'
import { sowLineOf } from '@/features/catalyst/plan/sow-line'
import { useSowActivities } from '@/hooks/useSowActivities'

export interface TableSelection {
  selected: ReadonlySet<string>
  onSelect: (id: string) => void
  onSelectAll: (visible: Deliverable[]) => void
  onClear: () => void
  onShareSelected: () => void
  onVerifySelected: () => void
}

interface PlanTableProps {
  rows: Deliverable[]
  lags: PillarLags
  pickup: PickupWindow
  page: number
  onPage: (page: number) => void
  selection: TableSelection
  actions: RowActions
}

/** Fixed widths; the deliverable title takes what's left and truncates. */
const COLUMNS: { label: string; width: string }[] = [
  { label: 'Deliverable', width: '' },
  { label: 'Pillar', width: 'w-[96px]' },
  { label: 'Owner', width: 'w-[120px]' },
  { label: 'Monthly qty', width: 'w-[168px]' },
  { label: 'Prep SLA', width: 'w-[120px]' },
  { label: 'Shared', width: 'w-[96px]' },
  { label: 'Live', width: 'w-[116px]' },
  { label: 'Impact', width: 'w-[120px]' },
  { label: 'Status', width: 'w-[136px]' },
]

function Head({
  visible,
  selection,
}: {
  visible: Deliverable[]
  selection: TableSelection
}): JSX.Element {
  const allOn = visible.length > 0 && visible.every(d => selection.selected.has(d.id))
  return (
    <thead>
      <tr>
        <th className={`${PLAN_TH} w-10`}>
          <input
            type="checkbox"
            checked={allOn}
            onChange={() => selection.onSelectAll(visible)}
            aria-label="Select all on this page"
            className="size-4 accent-[#e04a3d]"
          />
        </th>
        {COLUMNS.map(c => (
          <th key={c.label} className={`${PLAN_TH} ${c.width}`}>
            {c.label}
          </th>
        ))}
        <th className={`${PLAN_TH} w-[96px] text-right`}>Action</th>
      </tr>
    </thead>
  )
}

interface SelectionBarProps {
  rows: Deliverable[]
  selection: TableSelection
}

/** The floating bar, only while something is selected. */
function SelectionBar({ rows, selection }: SelectionBarProps): JSX.Element | null {
  if (selection.selected.size === 0) return null
  const counts = bulkCounts(selection.selected, rows)
  return (
    <BulkBar
      selected={selection.selected.size}
      canShare={counts.share}
      canVerify={counts.verify}
      onShare={selection.onShareSelected}
      onVerify={selection.onVerifySelected}
      onClear={selection.onClear}
    />
  )
}

const EMPTY = (
  <p className="px-4 py-12 text-center text-[13px] text-[var(--cat-ink-3)]">
    No deliverables in this view.
  </p>
)

interface RowsProps {
  visible: Deliverable[]
  lags: PillarLags
  pickup: PickupWindow
  selection: TableSelection
  actions: RowActions
}

/** The table body: a row per deliverable, with the SOW quantity and SLA of its activity. */
function Rows({ visible, lags, pickup, selection, actions }: RowsProps): JSX.Element {
  const sowActivities = useSowActivities()
  return (
    <tbody>
      {visible.map(d => (
        <PlanRow
          key={d.id}
          deliverable={d}
          lags={lags}
          pickup={pickup}
          selected={selection.selected.has(d.id)}
          onSelect={selection.onSelect}
          actions={actions}
          sow={sowLineOf(d.title, sowActivities)}
        />
      ))}
    </tbody>
  )
}

/** The deliverables as a clean table: checkboxes, one line per row, a bulk bar and pages. */
export function PlanTable({
  rows,
  lags,
  pickup,
  page,
  onPage,
  selection,
  actions,
}: PlanTableProps): JSX.Element {
  const visible = pageRows(rows, page)
  const pages = pageCount(rows.length)
  if (rows.length === 0) return EMPTY
  return (
    <div className="relative">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1330px] table-fixed">
          <Head visible={visible} selection={selection} />
          <Rows
            visible={visible}
            lags={lags}
            pickup={pickup}
            selection={selection}
            actions={actions}
          />
        </table>
      </div>
      {pages > 1 && (
        <Pager page={Math.min(page, pages)} pages={pages} total={rows.length} onPage={onPage} />
      )}
      <SelectionBar rows={rows} selection={selection} />
    </div>
  )
}
