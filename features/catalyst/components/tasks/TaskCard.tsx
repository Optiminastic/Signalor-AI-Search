import { TransitionLink } from '@/components/TransitionLink'
import { PriorityTag } from '@/features/catalyst/components/tasks/PriorityTag'
import { SignalTag } from '@/features/catalyst/components/tasks/SignalTag'
import {
  ActionCell,
  PromptLink,
  SourceMark,
} from '@/features/catalyst/components/tasks/TaskCardParts'
import type { TaskItem } from '@/features/catalyst/tasks-data'
import { useBrandPath } from '@/hooks/useBrandPath'
import { ArrowRight } from '@/lib/icons'

interface TaskCardProps {
  row: TaskItem
}

/** Priority, what it improves and where it was measured: the card's top line. */
function CardTags({ row }: TaskCardProps): JSX.Element {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
      <PriorityTag priority={row.priority} />
      <SignalTag signal={row.signal} effect={row.effect} />
      {row.source && <SourceMark source={row.source} findingCode={row.findingCode} />}
    </div>
  )
}

/**
 * One action as a card: a plain-language headline, one sentence on why it
 * matters, then what you can do about it. The headline is a real link whose click
 * area stretches over the whole card, so the card opens the action's own page
 * for mouse and keyboard alike; the footer controls sit above it and act in place.
 */
export function TaskCard({ row }: TaskCardProps): JSX.Element {
  const brandPath = useBrandPath()
  const href = brandPath(`tasks/${row.taskId}`)
  return (
    <li className="cat-card-edge relative flex flex-col gap-3 rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-4 transition-colors hover:bg-[var(--cat-hover)]">
      <CardTags row={row} />
      <div className="flex min-w-0 flex-col gap-1">
        <h3 className="text-[15px] font-semibold text-[var(--cat-ink)]">
          <TransitionLink href={href} className="after:absolute after:inset-0 after:content-['']">
            {row.name}
          </TransitionLink>
        </h3>
        <p className="line-clamp-2 text-[13px] text-[var(--cat-ink-2)]">
          {row.effect || row.description}
        </p>
      </div>
      <div className="relative z-10 flex flex-wrap items-center gap-3 border-t border-[var(--cat-border-soft)] pt-3">
        <ActionCell
          recommendationId={row.recommendationId}
          findingCode={row.findingCode}
          done={row.progress >= 100}
        />
        {row.promptTrackId !== undefined && <PromptLink promptTrackId={row.promptTrackId} />}
        <TransitionLink
          href={href}
          className="ml-auto inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--cat-ink)] underline-offset-2 hover:underline"
        >
          View details
          <ArrowRight size={13} />
        </TransitionLink>
      </div>
    </li>
  )
}
