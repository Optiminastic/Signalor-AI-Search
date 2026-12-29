import { TaskCard } from '@/features/catalyst/components/tasks/TaskCard'
import type { TaskItem } from '@/features/catalyst/tasks-data'

interface TaskCardListProps {
  rows: TaskItem[]
}

/** The actions as a single column of cards, in the order the backend ranked them. */
export function TaskCardList({ rows }: TaskCardListProps): JSX.Element {
  return (
    <ul className="cat-rise flex min-w-0 flex-col gap-3">
      {rows.map(row => (
        <TaskCard key={row.taskId} row={row} />
      ))}
    </ul>
  )
}
