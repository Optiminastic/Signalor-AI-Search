'use client'

import { PLAN_TH } from '@/features/catalyst/components/plan/plan-styles'
import {
  SOW_PILLAR_LABEL,
  type SowActivity,
  type SowEdits,
} from '@/features/catalyst/plan/master-sow'
import { Check, Plus } from '@/lib/icons'

const HEADERS = [
  'Task ID / Type',
  'Pillar & Scope',
  'Deliverable / Activity',
  'No. of Pages / Monthly Qty',
  'Rec. Prep & Share SLA',
  'Sprint Week / Phase',
  'Owner / Cadence',
  'Impact & Auto-Verify',
  'Applicability',
  'Sync to Plan',
]

const TD =
  'border-r border-t border-[var(--cat-card-border)] px-3 py-2.5 align-top text-[12.5px] leading-snug text-[var(--cat-ink)] last:border-r-0'

interface MasterSowTableProps {
  rows: SowActivity[]
  onEdit: (id: string, field: keyof SowEdits[string], value: string) => void
  /** Activity ids already on the Smart Forecast. */
  inForecast: ReadonlySet<string>
  onAdd: (activity: SowActivity) => void
}

interface EditableProps {
  value: string
  label: string
  onChange: (value: string) => void
}

/** A cell the agency can tailor before exporting (quantity and SLA). */
function Editable({ value, label, onChange }: EditableProps): JSX.Element {
  return (
    <input
      value={value}
      aria-label={label}
      onChange={e => onChange(e.target.value)}
      className="w-full min-w-[150px] rounded border border-dashed border-[var(--cat-control-border)] bg-transparent px-1.5 py-1 text-[12.5px] text-[var(--cat-ink)] hover:border-[#e04a3d]/60 focus:border-solid focus:border-[#e04a3d] focus:outline-none"
    />
  )
}

function Two({ top, bottom }: { top: string; bottom: string }): JSX.Element {
  return (
    <>
      <span className="block font-medium">{top}</span>
      <span className="block text-[11.5px] text-[var(--cat-ink-3)]">{bottom}</span>
    </>
  )
}

function AddButton({ added, onAdd }: { added: boolean; onAdd: () => void }): JSX.Element {
  if (added) {
    return (
      <span className="inline-flex items-center gap-1 text-[12px] font-medium whitespace-nowrap text-[var(--cat-ink-3)]">
        <Check size={13} strokeWidth={2.2} /> In forecast
      </span>
    )
  }
  return (
    <button
      type="button"
      onClick={onAdd}
      className="inline-flex items-center gap-1 rounded-md border border-[var(--cat-control-border)] px-2 py-1 text-[12px] font-medium whitespace-nowrap text-[var(--cat-ink)] transition-colors hover:bg-[var(--cat-hover)]"
    >
      <Plus size={13} strokeWidth={2.2} /> Add to Forecast
    </button>
  )
}

interface RowProps {
  a: SowActivity
  added: boolean
  onEdit: MasterSowTableProps['onEdit']
  onAdd: () => void
}

function Row({ a, added, onEdit, onAdd }: RowProps): JSX.Element {
  return (
    <tr>
      <td className={`${TD} whitespace-nowrap`}>
        <Two top={a.id} bottom={a.type} />
      </td>
      <td className={`${TD} whitespace-nowrap`}>
        <Two top={SOW_PILLAR_LABEL[a.pillar]} bottom={a.scope} />
      </td>
      <td className={`${TD} min-w-[280px]`}>{a.activity}</td>
      <td className={TD}>
        <Editable value={a.qty} label={`${a.id} quantity`} onChange={v => onEdit(a.id, 'qty', v)} />
      </td>
      <td className={TD}>
        <Editable value={a.sla} label={`${a.id} SLA`} onChange={v => onEdit(a.id, 'sla', v)} />
      </td>
      <td className={`${TD} whitespace-nowrap`}>
        <Two top={a.week} bottom={a.phase} />
      </td>
      <td className={`${TD} min-w-[150px]`}>
        <Two top={a.owner} bottom={a.cadence} />
      </td>
      <td className={`${TD} min-w-[180px]`}>
        <Two top={a.impactWindow} bottom={a.verify} />
      </td>
      <td className={`${TD} whitespace-nowrap`}>
        {a.local ? 'Conditional: Local' : 'All Brands (Core)'}
      </td>
      <td className={TD}>
        <AddButton added={added} onAdd={onAdd} />
      </td>
    </tr>
  )
}

/** The 30-activity SOW template as a sheet: quantity and SLA editable inline. */
export function MasterSowTable({
  rows,
  onEdit,
  inForecast,
  onAdd,
}: MasterSowTableProps): JSX.Element {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr>
            {HEADERS.map(h => (
              <th key={h} className={PLAN_TH}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(a => (
            <Row
              key={a.id}
              a={a}
              added={inForecast.has(a.id)}
              onEdit={onEdit}
              onAdd={() => onAdd(a)}
            />
          ))}
        </tbody>
      </table>
      {rows.length === 0 && (
        <p className="px-3 py-6 text-center text-[12.5px] text-[var(--cat-ink-3)]">
          No activities match these filters.
        </p>
      )}
    </div>
  )
}
