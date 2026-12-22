import { ActionRow } from '@/features/catalyst/components/outcomes/ActionRow'
import { PLAN_TH } from '@/features/catalyst/components/plan/plan-styles'
import type { SignalAction } from '@/features/catalyst/signals/signals-types'

const COLUMNS: { label: string; width: string; help?: string }[] = [
  { label: 'Date', width: 'w-[76px]' },
  { label: 'Action', width: '' },
  { label: 'Page', width: 'w-[150px]' },
  { label: 'By', width: 'w-[88px]' },
  {
    label: 'Outcome',
    width: 'w-[270px]',
    help: 'Dots: live, crawled, indexed, cited. Then what it achieved: visitors, AI sites that cited it, more AI crawling, or where it stands.',
  },
  { label: 'Result', width: 'w-[104px]' },
]

interface ActionsTableProps {
  actions: SignalAction[]
  onOpen: (id: string) => void
}

const EMPTY = (
  <p className="px-4 py-12 text-center text-[13px] text-[var(--cat-ink-3)]">
    No actions match these filters.
  </p>
)

/** Every action with its outcome chain and result label, newest first. */
export function ActionsTable({ actions, onOpen }: ActionsTableProps): JSX.Element {
  if (actions.length === 0) return EMPTY
  const rows = [...actions].sort((a, b) => b.at.localeCompare(a.at))
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1000px] table-fixed">
        <thead>
          <tr>
            {COLUMNS.map(c => (
              <th key={c.label} className={`${PLAN_TH} ${c.width}`} title={c.help}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(a => (
            <ActionRow key={a.id} action={a} onOpen={onOpen} />
          ))}
        </tbody>
      </table>
    </div>
  )
}
