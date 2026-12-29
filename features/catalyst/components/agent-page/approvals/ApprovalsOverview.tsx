import { CircleCheck, CircleX, Clock, Inbox } from 'lucide-react'

import {
  stateSplit,
  typeSplit,
  type Counted,
} from '@/features/catalyst/components/agent-page/approvals/approvals-model'
import {
  countOf,
  total,
  type Slice,
} from '@/features/catalyst/components/agent-page/charts/chart-model'
import { ChartCard } from '@/features/catalyst/components/agent-page/charts/ChartCard'
import { Legend } from '@/features/catalyst/components/agent-page/charts/Legend'
import { SplitTicks } from '@/features/catalyst/components/agent-page/charts/SplitTicks'
import { StatTile } from '@/features/catalyst/components/agent-page/charts/StatTile'
import { BLUE, GREEN, NEG, YELLOW } from '@/features/catalyst/constants'

type ApprovalsOverviewProps = Counted

function plural(count: number, one: string, many: string): string {
  return count === 1 ? one : many
}

/** Where the drafts stand, as four short figures. Labels stay short: the drawer is narrow. */
function Figures({ states }: { states: Slice[] }): JSX.Element {
  const waiting = countOf(states, 'waiting')
  const notSent = countOf(states, 'danger') + countOf(states, 'closed')
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      <StatTile
        {...{ label: 'To review', value: String(waiting), icon: Inbox, color: YELLOW }}
        note={plural(waiting, 'draft needs you', 'drafts need you')}
      />
      <StatTile
        {...{ label: 'Going out', icon: Clock, color: BLUE, note: 'approved by you' }}
        value={String(countOf(states, 'progress'))}
      />
      <StatTile
        {...{ label: 'Sent', icon: CircleCheck, color: GREEN, note: 'sent or published' }}
        value={String(countOf(states, 'success'))}
      />
      <StatTile
        {...{ label: 'Not sent', icon: CircleX, color: NEG, note: 'failed or closed' }}
        value={String(notSent)}
      />
    </div>
  )
}

/**
 * The Approvals tab at a glance: where every draft stands, and what kinds of draft
 * they are, in the colours of the rows below. Counted from the lists the tab shows.
 */
export function ApprovalsOverview({
  pending,
  results,
}: ApprovalsOverviewProps): JSX.Element | null {
  const counted = { pending, results }
  const types = typeSplit(counted)
  const all = total(types)
  if (all === 0) return null
  return (
    <div className="flex flex-col gap-2">
      <Figures states={stateSplit(counted)} />
      <ChartCard
        title="Drafts by type"
        note={`${String(all)} ${plural(all, 'draft', 'drafts')} on this tab, in every state`}
      >
        <SplitTicks slices={types} />
        <div className="mt-3">
          <Legend slices={types} columns={2} />
        </div>
      </ChartCard>
    </div>
  )
}
