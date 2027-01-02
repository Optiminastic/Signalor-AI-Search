'use client'

import { ToolbarSelect } from '@/features/catalyst/components/ToolbarSelect'
import { formatStatus } from '@/features/catalyst/tasks-data'
import { useAgentMutations } from '@/hooks/useAgentPlan'
import type { TaskDetail } from '@/hooks/useTaskDetail'

/** What a person can set. "Verified" is only ever given by checking the live site. */
const SETTABLE = ['pending', 'in_progress', 'awaiting_client', 'completed']

/** Where the action stands, changed in place. */
export function TaskStatusSelect({ task }: { task: TaskDetail }): JSX.Element {
  const { setStatus } = useAgentMutations()
  const current = task.status === 'open' ? 'pending' : task.status
  const values = SETTABLE.includes(current) ? SETTABLE : [current, ...SETTABLE]
  return (
    <ToolbarSelect
      label="Status"
      value={current}
      options={values.map(value => ({ value, label: formatStatus(value) }))}
      onChange={value => {
        if (value !== current) setStatus(task.id, value)
      }}
    />
  )
}
