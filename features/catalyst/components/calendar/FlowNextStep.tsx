'use client'

import Link from 'next/link'

import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import type { PlanTaskChoice } from '@/lib/api/agent-mode-approvals'
import type { TaskFlow } from '@/lib/api/agent-mode-task-flow'
import { ArrowRight } from '@/lib/icons'

export interface FlowLinks {
  /** Agent mode opened on the Approvals tab, where drafts are reviewed. */
  approvalsHref: string
  /** Where site tools (WordPress, GitHub) are connected. */
  integrationsHref: string
  /** Agent mode, where Gmail and Buffer are connected (the + by the chat box). */
  agentHref: string
}

interface FlowNextStepProps {
  flow: TaskFlow
  links: FlowLinks
  busy: boolean
  onSetStatus: (taskId: number, status: PlanTaskChoice) => void
}

const BOX = 'flex flex-col gap-2 rounded-xl border border-[var(--cat-border)] p-3'
const TITLE = 'text-[11px] font-semibold tracking-[0.08em] text-[var(--cat-ink-3)] uppercase'
const LINK =
  'auth-cta-btn inline-flex h-[34px] items-center gap-1.5 self-start rounded-md px-3 text-[13px] font-semibold text-white'
/** Steps that are done in Agent mode's Approvals tab. */
const IN_APPROVALS = new Set(['review_draft', 'add_contact', 'check_outcome', 'open_draft'])
/** Tools connected from the chat's + menu, not the Integrations page. */
const CHAT_TOOLS = /gmail|buffer|hunter|apollo/i

function hrefFor(flow: TaskFlow, links: FlowLinks): string | null {
  const { key } = flow.next_step
  if (IN_APPROVALS.has(key)) return links.approvalsHref
  if (key === 'connect_tool')
    return CHAT_TOOLS.test(flow.note) ? links.agentHref : links.integrationsHref
  return null
}

/** Steps that change the task itself: restoring a skipped one, or skipping a planned one. */
const STATUS_CHANGE: Record<string, PlanTaskChoice> = { restore: 'planned', skip: 'skipped' }

type OwnerFixProps = Pick<FlowNextStepProps, 'flow' | 'busy' | 'onSetStatus'>

/** A website fix: what to do, which pages or crawlers, and marking it done. */
function OwnerFix({ flow, busy, onSetStatus }: OwnerFixProps): JSX.Element {
  return (
    <>
      <p className="text-[13px] text-[var(--cat-ink)]">{flow.note}</p>
      {flow.items.length > 0 && (
        <ul className="flex flex-col gap-0.5 text-[12.5px] break-all text-[var(--cat-ink-2)]">
          {flow.items.map(item => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
      <PrimaryButton disabled={busy} onClick={() => onSetStatus(flow.task.id, 'done')}>
        Mark as done
      </PrimaryButton>
      <p className="text-[12px] text-[var(--cat-ink-3)]">
        The agent also checks again by itself and closes this when the problem is gone.
      </p>
    </>
  )
}

/** The one thing the owner can do next for this task, as a button; or that nothing is needed. */
export function FlowNextStep({ flow, links, busy, onSetStatus }: FlowNextStepProps): JSX.Element {
  const { key, label } = flow.next_step
  const href = hrefFor(flow, links)
  const choice = STATUS_CHANGE[key] ?? null
  return (
    <section aria-label="Your next step" className={BOX}>
      <h4 className={TITLE}>Your next step</h4>
      {href && (
        <Link href={href} className={LINK}>
          {label} <ArrowRight size={14} strokeWidth={2.2} aria-hidden />
        </Link>
      )}
      {choice === 'planned' && (
        <PrimaryButton disabled={busy} onClick={() => onSetStatus(flow.task.id, choice)}>
          {label}
        </PrimaryButton>
      )}
      {choice === 'skipped' && (
        <>
          <p className="text-[13px] text-[var(--cat-ink)]">Nothing needed from you yet.</p>
          <button
            type="button"
            disabled={busy}
            onClick={() => onSetStatus(flow.task.id, choice)}
            className="self-start text-[12.5px] text-[var(--cat-ink-2)] underline underline-offset-2 hover:text-[var(--cat-ink)] disabled:opacity-60"
          >
            {label}
          </button>
        </>
      )}
      {key === 'owner_fix' && <OwnerFix flow={flow} busy={busy} onSetStatus={onSetStatus} />}
      {!href && !choice && key !== 'owner_fix' && (
        <p className="text-[13px] text-[var(--cat-ink)]">{label}.</p>
      )}
    </section>
  )
}
