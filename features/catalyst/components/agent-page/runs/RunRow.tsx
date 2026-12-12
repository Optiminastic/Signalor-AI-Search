'use client'

import Link from 'next/link'
import { useState } from 'react'

import { formatCost, formatWhen, runHeadline } from '@/features/catalyst/agent-runs'
import { PANEL } from '@/features/catalyst/components/agent-page/approvals/approval-styles'
import { RunStatusPill } from '@/features/catalyst/components/agent-page/runs/RunStatusPill'
import { RunSteps } from '@/features/catalyst/components/agent-page/runs/RunSteps'
import type { AgentRun } from '@/lib/api/agent-mode-runs'
import { ArrowRight, ChevronRight } from '@/lib/icons'

interface RunRowProps {
  orgSlug: string
  run: AgentRun
}

function Meta({ run }: { run: AgentRun }): JSX.Element {
  const who = run.trigger === 'manual' ? 'Started by you' : 'Scheduled'
  return (
    <span className="text-[11.5px] text-[var(--cat-ink-3)] tabular-nums">
      {who} · {formatWhen(run.createdAt)} · {run.steps} steps · {formatCost(run.costUsd)}
    </span>
  )
}

interface RunDetailsProps extends RunRowProps {
  panelId: string
}

/** An open run: its steps, and where to go to see what it added. */
function RunDetails({ panelId, orgSlug, run }: RunDetailsProps): JSX.Element {
  return (
    <div id={panelId} className="border-t border-[var(--cat-border)] px-3 py-3 pl-9">
      <RunSteps orgSlug={orgSlug} runId={run.id} />
      {run.addedTaskIds.length > 0 && (
        <Link
          href={`/dashboard/${orgSlug}/calendar`}
          className="mt-3 inline-flex items-center gap-1 text-[12.5px] font-medium text-[var(--cat-ink)] underline underline-offset-2"
        >
          See the new tasks in your Calendar <ArrowRight size={13} strokeWidth={2.2} aria-hidden />
        </Link>
      )}
    </div>
  )
}

/** One run: status, when, and its result; opening it shows every step it took. */
export function RunRow({ orgSlug, run }: RunRowProps): JSX.Element {
  const [open, setOpen] = useState(false)
  const panelId = `agent-run-${String(run.id)}`
  return (
    <li className={`${PANEL} flex flex-col`}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(o => !o)}
        className="flex w-full items-start gap-3 p-3 text-left focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none"
      >
        <ChevronRight
          size={14}
          strokeWidth={2.2}
          aria-hidden
          className={`mt-1 shrink-0 text-[var(--cat-ink-3)] transition-transform ${open ? 'rotate-90' : ''}`}
        />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex flex-wrap items-center gap-2">
            <span className="text-[13.5px] font-medium text-[var(--cat-ink)]">
              {run.routineTitle}
            </span>
            <RunStatusPill status={run.status} />
          </span>
          <span className="text-[12.5px] text-[var(--cat-ink-2)]">{runHeadline(run)}</span>
          <Meta run={run} />
        </span>
      </button>
      {open && <RunDetails panelId={panelId} orgSlug={orgSlug} run={run} />}
    </li>
  )
}
