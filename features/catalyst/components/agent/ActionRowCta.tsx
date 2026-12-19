'use client'

import { TransitionLink } from '@/components/TransitionLink'
import { ActionCtaButton } from '@/features/catalyst/components/agent/ActionCtaButton'
import { isTaskDone, taskTypeOf } from '@/features/catalyst/tasks-data'
import { useBrandPath } from '@/hooks/useBrandPath'
import type { AgentAction } from '@/lib/api/agent'
import { GitPullRequest, Lock, Sparkles } from '@/lib/icons'

const BRAND =
  'shadow-nav-selected inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md bg-linear-to-b from-[#e04a3d] to-[#c53f34] px-3 text-[12px] font-medium whitespace-nowrap text-white'
const DARK =
  'inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md bg-[var(--cat-ink)] px-3 text-[12px] font-medium whitespace-nowrap text-[var(--cat-card)] transition-opacity hover:opacity-90'

/** Done-for-you fixes by the team: shown so customers know it's coming, not usable yet. */
function DfyLocked(): JSX.Element {
  return (
    <button
      type="button"
      disabled
      title="DFY Tech Fix ($99): our developers fix it for you. Coming soon."
      className="inline-flex h-8 shrink-0 cursor-not-allowed items-center gap-1.5 rounded-md border border-[var(--cat-border)] px-3 text-[12px] font-medium whitespace-nowrap text-[var(--cat-ink-3)]"
    >
      <Lock size={12} />
      DFY Tech Fix ($99)
    </button>
  )
}

/** The Page Enhancer on the action's page, scanning it and opening the section that fixes it. */
function enhancerPath(action: AgentAction): string {
  const page = action.page_url ? `page=${encodeURIComponent(action.page_url)}&` : ''
  return `content?${page}fix=${action.action_id}`
}

function enhancerLabel(action: AgentAction): string {
  return action.rewrite_ready ? 'Review rewrite' : 'Fix with agent'
}

/** The CTA column is wider on On-site rows, which carry the auto-fix and DFY buttons. */
export function ctaWidth(group: string): string {
  return group === 'On-site' ? 'w-[300px]' : 'w-[104px]'
}

/**
 * The work button for a Today row, by section. Content actions open the Content
 * page (a new page is drafted there, an existing page is edited there); on-site
 * actions offer the GitHub auto-fix where the agent can do it, plus the locked
 * DFY option. Finished tasks show their status, as before.
 */
export function ActionRowCta({
  action,
  group,
}: {
  action: AgentAction
  group: string
}): JSX.Element {
  const brandPath = useBrandPath()
  if (isTaskDone(action.status)) return <ActionCtaButton action={action} />

  if (group === 'Content') {
    const newPage = taskTypeOf(action) === 'page'
    const href = newPage
      ? brandPath(`optimisation?tab=drafts&action=${action.action_id}`)
      : brandPath(enhancerPath(action))
    return (
      <TransitionLink href={href} className={BRAND}>
        <Sparkles size={13} />
        {newPage ? 'Draft with Agent' : enhancerLabel(action)}
      </TransitionLink>
    )
  }

  if (group === 'On-site') {
    return (
      <>
        {action.kind === 'auto' ? (
          <TransitionLink href={brandPath(`tasks/${action.action_id}`)} className={DARK}>
            <GitPullRequest size={13} />
            Auto-fix (GitHub PR)
          </TransitionLink>
        ) : (
          <ActionCtaButton action={action} />
        )}
        <DfyLocked />
      </>
    )
  }

  return <ActionCtaButton action={action} />
}
