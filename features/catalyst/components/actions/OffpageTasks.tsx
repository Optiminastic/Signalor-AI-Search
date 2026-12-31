import { TransitionLink } from '@/components/TransitionLink'
import { ROW_ACTION } from '@/features/catalyst/components/backlinks/GetPlacedLink'
import { useBrandPath } from '@/hooks/useBrandPath'
import type { AgentAction } from '@/lib/api/agent'
import { ArrowRight, Link2 } from '@/lib/icons'

/** The plan's off-page tasks, as quiet rows under the sites. */
export function OffpageTasks({ tasks }: { tasks: AgentAction[] }): JSX.Element {
  const brandPath = useBrandPath()
  return (
    <ul className="divide-y divide-[var(--cat-border)] border-t border-[var(--cat-border)] bg-[var(--cat-content)]">
      {tasks.map(task => (
        <li key={task.action_id} className="flex items-center gap-3 px-4 py-2.5">
          <Link2 size={16} aria-hidden className="shrink-0 text-[var(--cat-ink-3)]" />
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-semibold text-[var(--cat-ink)]">{task.title}</p>
            {task.description && (
              <p className="text-[12px] text-[var(--cat-ink-3)]">{task.description}</p>
            )}
          </div>
          <TransitionLink
            href={brandPath(`tasks/${task.action_id}`)}
            aria-label={`See steps: ${task.title}`}
            className={ROW_ACTION}
          >
            See steps
            <ArrowRight size={15} aria-hidden />
          </TransitionLink>
        </li>
      ))}
    </ul>
  )
}
