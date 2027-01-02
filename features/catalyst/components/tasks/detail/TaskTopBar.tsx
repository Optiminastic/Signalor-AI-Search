'use client'

import { TransitionLink } from '@/components/TransitionLink'
import type { Neighbours } from '@/features/catalyst/components/tasks/detail/action-page-model'
import { useBrandPath } from '@/hooks/useBrandPath'
import { useTaskNeighbours } from '@/hooks/useTaskNeighbours'
import { ArrowLeft, ChevronLeft, ChevronRight } from '@/lib/icons'

const STEP =
  'inline-flex h-8 items-center gap-1 px-2.5 text-[12.5px] font-medium text-[var(--cat-ink)] transition-colors hover:bg-[var(--cat-hover)]'

interface StepLinkProps {
  id: number | null
  direction: 'previous' | 'next'
}

/** To the action beside this one; greyed out at the ends of the list. */
function StepLink({ id, direction }: StepLinkProps): JSX.Element {
  const brandPath = useBrandPath()
  const back = direction === 'previous'
  const label = (
    <>
      {back && <ChevronLeft size={14} aria-hidden />}
      {back ? 'Prev' : 'Next'}
      {!back && <ChevronRight size={14} aria-hidden />}
    </>
  )
  if (id === null) {
    return (
      <span aria-disabled className={`${STEP} pointer-events-none opacity-40`}>
        {label}
      </span>
    )
  }
  return (
    <TransitionLink
      href={brandPath(`tasks/${id}`)}
      aria-label={`${back ? 'Previous' : 'Next'} action`}
      className={STEP}
    >
      {label}
    </TransitionLink>
  )
}

function Stepper({ place }: { place: Neighbours }): JSX.Element {
  return (
    <nav
      aria-label="Actions"
      className="ml-auto flex shrink-0 items-center divide-x divide-[var(--cat-border)] overflow-hidden rounded-lg border border-[var(--cat-control-border)] bg-[var(--cat-card)]"
    >
      <StepLink id={place.previous} direction="previous" />
      <span className="px-2.5 font-mono text-[12px] leading-8 text-[var(--cat-ink-2)] tabular-nums">
        {place.position} of {place.total}
      </span>
      <StepLink id={place.next} direction="next" />
    </nav>
  )
}

/** Where you are: back to the list, this action's number, and the actions beside it. */
export function TaskTopBar({ taskId }: { taskId: number | null }): JSX.Element {
  const brandPath = useBrandPath()
  const place = useTaskNeighbours(taskId ?? 0)
  return (
    <div className="flex min-h-8 items-center gap-2.5 text-[13px]">
      <TransitionLink
        href={brandPath('actions')}
        className="inline-flex items-center gap-1.5 font-medium text-[var(--cat-ink-2)] transition-colors hover:text-[var(--cat-ink)]"
      >
        <ArrowLeft size={14} aria-hidden />
        Back to Actions
      </TransitionLink>
      {taskId !== null && (
        <>
          <span aria-hidden className="text-[var(--cat-ink-3)]">
            /
          </span>
          <span className="rounded-md bg-[var(--cat-hover)] px-2 py-0.5 font-mono text-[12px] text-[var(--cat-ink)]">
            ACTION-{taskId}
          </span>
        </>
      )}
      {place && place.position > 0 && <Stepper place={place} />}
    </div>
  )
}
