'use client'

import { dragIdea } from '@/features/catalyst/components/content-studio/calendar-dnd'
import { DROP_RING } from '@/features/catalyst/components/content-studio/CalendarGrid'
import {
  UnscheduledList,
  type UnscheduledHandlers,
} from '@/features/catalyst/components/content-studio/UnscheduledList'
import { useDayDrop } from '@/features/catalyst/components/content-studio/useDayDrop'
import { useContentGaps } from '@/hooks/useContentGaps'
import type { ContentGap, DraftSummary } from '@/lib/api/content-drafts'
import { CalendarDays, GripVertical, Lightbulb } from '@/lib/icons'

const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 })
const MAX_IDEAS = 12

export interface Idea {
  id: number
  prompt: string
  topic: string
  volume: number | null
}

const norm = (text: string): string => text.trim().toLowerCase().replace(/\s+/g, ' ')

/** Each open gap's most-searched prompt, biggest demand first. */
export function ideasFrom(gaps: ContentGap[], planned: string[] = []): Idea[] {
  const seen = new Set(planned.map(norm))
  return gaps
    .filter(g => g.status === 'open' && g.prompts.length > 0)
    .map(g => {
      const top = g.prompts.reduce((a, b) => ((b.volume ?? -1) > (a.volume ?? -1) ? b : a))
      return { id: g.id, prompt: top.text, topic: g.topic, volume: top.volume }
    })
    .sort((a, b) => (b.volume ?? -1) - (a.volume ?? -1))
    .filter(idea => {
      // One card per prompt, and none for a prompt that already has a page.
      const key = norm(idea.prompt)
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
    .slice(0, MAX_IDEAS)
}

type OnPlan = (prompt: string, gapId: number) => void

function IdeaCard({ idea, onPlan }: { idea: Idea; onPlan: OnPlan }): JSX.Element {
  return (
    <li
      draggable
      onDragStart={event => dragIdea(event, idea.prompt, idea.id)}
      className="group/idea flex cursor-grab gap-1.5 rounded-md border border-[var(--cat-border)] bg-[var(--cat-card)] p-2 transition-[border-color,box-shadow] hover:border-[var(--cat-ink-3)]/40 hover:shadow-[0_2px_6px_rgba(16,24,40,0.08)] active:cursor-grabbing"
    >
      <GripVertical size={13} className="mt-0.5 shrink-0 text-[var(--cat-ink-3)]/60" aria-hidden />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="line-clamp-3 text-[12px] leading-snug font-medium text-[var(--cat-ink)]">
          {idea.prompt}
        </p>
        <p className="flex items-center gap-2 text-[11px] text-[var(--cat-ink-3)]">
          <span className="truncate">{idea.topic}</span>
          {idea.volume !== null && (
            <span className="shrink-0 tabular-nums">{compact.format(idea.volume)}/mo</span>
          )}
        </p>
      </div>
      <button
        type="button"
        onClick={() => onPlan(idea.prompt, idea.id)}
        aria-label={`Schedule: ${idea.prompt}`}
        title="Schedule this prompt"
        className="inline-flex size-6 shrink-0 items-center justify-center self-start rounded-md text-[var(--cat-ink-3)] transition-colors hover:bg-[var(--cat-hover)] hover:text-[#c53f34] focus-visible:outline-2 focus-visible:outline-[#e04a3d]"
      >
        <CalendarDays size={13} />
      </button>
    </li>
  )
}

function RailBody({
  ideas,
  isLoading,
  onPlan,
}: {
  ideas: Idea[]
  isLoading: boolean
  onPlan: OnPlan
}): JSX.Element {
  if (isLoading) {
    return (
      <ul className="flex flex-col gap-2" aria-busy>
        {[0, 1, 2].map(i => (
          <li key={i} className="h-16 animate-pulse rounded-md bg-[var(--cat-hover)]" />
        ))}
      </ul>
    )
  }
  if (ideas.length === 0) {
    return (
      <p className="text-[12px] leading-relaxed text-[var(--cat-ink-3)]">
        No open ideas yet. Run{' '}
        <span className="font-medium text-[var(--cat-ink-2)]">Find gaps</span> in New pages to get
        prompts buyers ask where the brand isn’t named.
      </p>
    )
  }
  return (
    <ul className="flex flex-col gap-2">
      {ideas.map(idea => (
        <IdeaCard key={idea.id} idea={idea} onPlan={onPlan} />
      ))}
    </ul>
  )
}

/** The rail's look, given its ideas (the container below loads them). */
interface PanelProps extends UnscheduledHandlers {
  ideas: Idea[]
  unscheduled: DraftSummary[]
  isLoading: boolean
  onPlan: OnPlan
  /** A calendar entry dropped on the rail: take it off the calendar. */
  onUnschedule: (id: number) => void
}

function RailHeading({ count }: { count: number }): JSX.Element {
  return (
    <>
      <div className="flex items-center gap-1.5">
        <Lightbulb size={14} className="text-[#e0a028]" aria-hidden />
        <h3 className="text-[13px] font-semibold text-[var(--cat-ink)]">Ideas to schedule</h3>
        {count > 0 && (
          <span className="ml-auto text-[11px] text-[var(--cat-ink-3)] tabular-nums">{count}</span>
        )}
      </div>
      <p className="-mt-1.5 text-[11px] text-[var(--cat-ink-3)]">
        Drag a prompt onto a day to plan its page. Drop a page here to take it off the calendar.
      </p>
    </>
  )
}

export function IdeasPanel(p: PanelProps): JSX.Element {
  const drop = useDayDrop(true, d => d.kind === 'entry' && p.onUnschedule(d.id))
  return (
    <aside
      {...drop.props}
      aria-label="Ideas to schedule"
      className={`flex flex-col gap-3 border-t border-[var(--cat-border-soft)] p-3 transition-colors lg:w-[272px] lg:shrink-0 lg:border-t-0 lg:border-l ${drop.over ? DROP_RING : ''}`}
    >
      <RailHeading count={p.ideas.length + p.unscheduled.length} />
      <div className="flex flex-col gap-4 lg:max-h-[640px] lg:overflow-y-auto">
        <UnscheduledList entries={p.unscheduled} h={p} />
        <RailBody ideas={p.ideas} isLoading={p.isLoading} onPlan={p.onPlan} />
      </div>
    </aside>
  )
}

/** Prompts from content gaps plus pages with no day: drag onto a day, or press a calendar button. */
export function IdeasRail({
  planned,
  ...props
}: Omit<PanelProps, 'ideas' | 'isLoading'> & { planned: string[] }): JSX.Element {
  const { gaps, isLoading } = useContentGaps()
  return <IdeasPanel {...props} ideas={ideasFrom(gaps, planned)} isLoading={isLoading} />
}
