import { ToolbarSelect } from '@/features/catalyst/components/ToolbarSelect'
import {
  KIND_LABEL,
  RESULT_LABEL,
  type ActionKind,
  type ResultLabel,
} from '@/features/catalyst/signals/signals-types'
import type { KindFilter, ResultFilter } from '@/features/catalyst/signals/signals-view-model'

const KIND_OPTIONS: { value: KindFilter; label: string }[] = [
  { value: 'all', label: 'All actions' },
  ...(Object.keys(KIND_LABEL) as ActionKind[]).map(k => ({ value: k, label: KIND_LABEL[k] })),
]

const RESULT_OPTIONS: { value: ResultFilter; label: string }[] = [
  { value: 'all', label: 'All results' },
  ...(Object.keys(RESULT_LABEL) as ResultLabel[]).map(r => ({ value: r, label: RESULT_LABEL[r] })),
]

interface OutcomeFiltersProps {
  kind: KindFilter
  result: ResultFilter
  onKind: (kind: KindFilter) => void
  onResult: (result: ResultFilter) => void
}

/** Filter the actions by type and by how sure the result is. */
export function OutcomeFilters({
  kind,
  result,
  onKind,
  onResult,
}: OutcomeFiltersProps): JSX.Element {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <ToolbarSelect label="Action type" value={kind} options={KIND_OPTIONS} onChange={onKind} />
      <ToolbarSelect label="Result" value={result} options={RESULT_OPTIONS} onChange={onResult} />
    </div>
  )
}
