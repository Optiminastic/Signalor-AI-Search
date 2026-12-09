'use client'

import { TransitionLink } from '@/components/TransitionLink'
import { ActionCtaButton } from '@/features/catalyst/components/agent/ActionCtaButton'
import { SiteFavicon } from '@/features/catalyst/components/SiteFavicon'
import { TaskShareMenu } from '@/features/catalyst/components/tasks/detail/TaskShareMenu'
import { TaskGlyph } from '@/features/catalyst/components/tasks/TaskGlyph'
import { publicFindingCode, sourceOf } from '@/features/catalyst/task-source'
import {
  formatEffort,
  formatStatus,
  humanizeTerm,
  isTaskDone,
} from '@/features/catalyst/tasks-data'
import { useAgentMutations } from '@/hooks/useAgentPlan'
import { useBrandPath } from '@/hooks/useBrandPath'
import type { TaskDetail } from '@/hooks/useTaskDetail'
import { useTaskVerify } from '@/hooks/useTaskVerify'
import { BadgeCheck, Check, Loader2, Zap } from '@/lib/icons'

const SEVERITY: Record<string, string> = {
  critical: '#E5484D',
  high: '#E5484D',
  medium: '#F6B93B',
  low: '#2FBE7E',
}

/* Where the action stands, as a dot tone: open work is neutral, work in flight
   is amber, done states are green. The state reads before the word does. */
const STATUS_DOT: Record<string, string> = {
  pending: 'var(--cat-ink-3)',
  open: 'var(--cat-ink-3)',
  in_progress: '#F6B93B',
  completed: '#2FBE7E',
  verified: '#1e8a5c',
  dismissed: 'var(--cat-ink-3)',
}

const SECONDARY =
  'inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--cat-border)] bg-[var(--cat-card)] px-3 text-[12.5px] font-medium text-[var(--cat-ink)] transition-colors hover:bg-[var(--cat-hover)] disabled:opacity-60'

function capitalize(word: string): string {
  return word ? word[0].toUpperCase() + word.slice(1) : word
}

const CHIP =
  'inline-flex h-[26px] items-center gap-1.5 rounded-md border border-[var(--cat-border)] bg-[var(--cat-card)] px-2 text-[11.5px] font-medium text-[var(--cat-ink-2)]'

/**
 * The action's context as icon chips — the issue-page row that carries
 * IP / browser / OS / environment on Sentry. Same facts as the Highlights
 * table, but worn on the masthead where they read without scrolling.
 */
function TaskChips({ task }: { task: TaskDetail }): JSX.Element | null {
  const source = sourceOf(task.source, task.findingCode)
  const chips: JSX.Element[] = []

  if (source) {
    chips.push(
      <span key="source" className={CHIP} title={source.detail}>
        <SiteFavicon domain={source.domain} size={13} />
        {source.label}
      </span>,
    )
  }
  if (task.pillar) {
    chips.push(
      <span key="pillar" className={CHIP}>
        {humanizeTerm(task.pillar)}
      </span>,
    )
  }
  // Backend often mirrors pillar into category; a twin chip says nothing.
  if (task.category && task.category !== task.pillar) {
    chips.push(
      <span key="category" className={CHIP}>
        {humanizeTerm(task.category)}
      </span>,
    )
  }
  if (task.canAutoFix) {
    chips.push(
      <span key="autofix" className={`${CHIP} text-[#1e8a5c]`}>
        <Zap size={12} />
        Auto-fixable
      </span>,
    )
  }

  if (chips.length === 0) return null
  return <div className="flex flex-wrap items-center gap-1.5">{chips}</div>
}

/** Breadcrumb: where this sits, and its short id. */
function Breadcrumb({ task }: { task: TaskDetail }): JSX.Element {
  const brandPath = useBrandPath()
  return (
    <nav className="flex items-center gap-2 text-[13px] text-[var(--cat-ink-2)]">
      <TransitionLink href={brandPath('actions')} className="hover:text-[var(--cat-ink)]">
        Actions
      </TransitionLink>
      <span className="text-[var(--cat-ink-3)]">/</span>
      {/* Truncated, with the full code on hover. These run to 60+ characters
          ("site:contact_sales_page_asks_11_questions_before_showing_any_pric"),
          and a breadcrumb that wraps to two lines of raw snake_case stops being
          a breadcrumb. The exact code is still in Highlights, selectable. */}
      <span className="flex min-w-0 items-center gap-1.5">
        <TaskGlyph title={task.title} description={task.description} size={14} />
        <span
          title={publicFindingCode(task.findingCode) || undefined}
          className="max-w-[28ch] truncate font-medium text-[var(--cat-ink)] sm:max-w-[44ch]"
        >
          {publicFindingCode(task.findingCode) || `ACTION-${task.id}`}
        </span>
      </span>
    </nav>
  )
}

/** The two numbers you weigh before starting: how urgent, how much work. */
function HeaderStats({ task }: { task: TaskDetail }): JSX.Element | null {
  const effort = formatEffort(task.effort)
  const stats = [
    {
      label: 'Priority',
      value: capitalize(task.priority),
      hint: 'How much this finding is holding your AI visibility back',
    },
    // formatEffort falls back to a dash placeholder. A dash set at 22px reads as
    // broken data, not as "unknown", so an unmeasured effort is simply not shown.
    {
      label: 'Effort',
      value: effort === '—' ? '' : capitalize(effort),
      hint: 'Estimated hands-on time to complete it yourself',
    },
  ].filter(stat => stat.value)
  if (stats.length === 0) return null
  return (
    <div className="flex shrink-0 items-start gap-7">
      {stats.map(stat => (
        <div key={stat.label} className="text-right">
          {/* The dotted underline is the universal "there is a definition here"
              affordance, and there was nothing behind it. Either it explains
              itself or the underline should go; "15m" in particular says nothing
              about what it measures. */}
          <div
            title={stat.hint}
            className="cursor-help text-[12.5px] text-[var(--cat-ink-2)] underline decoration-[var(--cat-border)] decoration-dotted underline-offset-4"
          >
            {stat.label}
          </div>
          <div className="mt-1.5 text-[22px] leading-none font-semibold text-[var(--cat-ink)]">
            {stat.value}
          </div>
        </div>
      ))}
    </div>
  )
}

/** Deliberately NOT gated on `isTaskDone`: verifying is what you do AFTER
 *  marking complete — it re-crawls the live site to prove the fix landed. So it
 *  stays available on `completed` and only disappears once already verified, or
 *  when the action was dismissed and there is nothing to prove. */
function VerifyButton({ task }: { task: TaskDetail }): JSX.Element | null {
  const { verify, verifying } = useTaskVerify(task.id)
  if (task.status === 'verified' || task.status === 'dismissed') return null
  return (
    <button
      type="button"
      disabled={verifying}
      onClick={verify}
      title="Re-crawl your live site and confirm this fix is actually done"
      className={SECONDARY}
    >
      {verifying ? <Loader2 size={13} className="animate-spin" /> : <BadgeCheck size={13} />}
      {verifying ? 'Verifying…' : 'Verify'}
    </button>
  )
}

function CompleteButton({ task }: { task: TaskDetail }): JSX.Element | null {
  const { setStatus, busyActionId } = useAgentMutations()
  if (isTaskDone(task.status)) return null
  return (
    <button
      type="button"
      disabled={busyActionId === task.id}
      onClick={() => setStatus(task.id, 'completed')}
      className={SECONDARY}
    >
      <Check size={13} />
      Mark complete
    </button>
  )
}

/** Where the action stands and which page it points at. */
function StatusLine({ task, page }: { task: TaskDetail; page?: string }): JSX.Element {
  return (
    <p className="mt-2 flex flex-wrap items-center gap-2 text-[12.5px] text-[var(--cat-ink-3)]">
      <span className="flex items-center gap-1.5 font-medium text-[var(--cat-ink-2)]">
        <span
          aria-hidden
          className="h-[7px] w-[7px] rounded-full"
          style={{ background: STATUS_DOT[task.status] ?? 'var(--cat-ink-3)' }}
        />
        {formatStatus(task.status)}
      </span>
      {page && (
        <>
          <span aria-hidden>·</span>
          <span title={page} className="truncate font-mono">
            {page.replace(/^https?:\/\//, '')}
          </span>
        </>
      )}
    </p>
  )
}

/** Title, the one-line reason behind a severity bar, then status and location. */
function Headline({ task }: { task: TaskDetail }): JSX.Element {
  const page = task.affectedPages[0]
  return (
    <div className="min-w-0 flex-1">
      <h1 className="text-[22px] leading-tight font-bold tracking-tight text-balance text-[var(--cat-ink)]">
        {task.isTopFix && (
          <span className="text-primary-ink mr-1.5" title="Top fix for today">
            ★
          </span>
        )}
        {task.title}
      </h1>
      {task.why && (
        <p
          className="mt-1.5 border-l-2 pl-2.5 text-[13.5px] leading-snug text-[var(--cat-ink-2)]"
          style={{ borderColor: SEVERITY[task.priority] ?? 'var(--cat-border)' }}
        >
          {task.why}
        </p>
      )}
      <StatusLine task={task} page={page} />
    </div>
  )
}

/**
 * The masthead, in the issue-page idiom.
 *
 * Reads top-down as identity → what happened → what you can do: breadcrumb and
 * short id, the finding as the headline, the detail beneath it behind a
 * severity bar, then a status/where line, then the controls on their own row.
 *
 * The severity bar is the only place colour encodes urgency, so the brand red
 * stays reserved for the one action worth taking. The title wraps rather than
 * truncating — an action is identified by its whole sentence.
 */
export function TaskDetailHeader({ task }: { task: TaskDetail }): JSX.Element {
  return (
    <div className="flex flex-col gap-2.5">
      <Breadcrumb task={task} />

      <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-3">
        <Headline task={task} />
        <HeaderStats task={task} />
      </div>

      <TaskChips task={task} />

      <div className="flex flex-wrap items-center gap-2 pt-0.5">
        {task.planAction && <ActionCtaButton action={task.planAction} primary />}
        <VerifyButton task={task} />
        <CompleteButton task={task} />
        <TaskShareMenu task={task} />
        <span className="ml-auto flex items-center gap-2 text-[12.5px] text-[var(--cat-ink-3)]">
          Assignee
          <span className="rounded-md border border-[var(--cat-border)] px-2 py-1 text-[var(--cat-ink-2)]">
            {task.assigneeEmail || 'Unassigned'}
          </span>
        </span>
      </div>
    </div>
  )
}
