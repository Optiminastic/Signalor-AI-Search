'use client'

import { anyActive } from '@/features/catalyst/agent-runs'
import {
  MUTED_TEXT,
  SECTION_TITLE,
} from '@/features/catalyst/components/agent-page/approvals/approval-styles'
import { NewRoutineForm } from '@/features/catalyst/components/agent-page/runs/NewRoutineForm'
import { RoutineCard } from '@/features/catalyst/components/agent-page/runs/RoutineCard'
import { RunRow } from '@/features/catalyst/components/agent-page/runs/RunRow'
import { RunsSummary } from '@/features/catalyst/components/agent-page/runs/RunsSummary'
import { useAgentRuns, type AgentRuns } from '@/hooks/useAgentRuns'

interface RunsPanelProps {
  orgSlug: string
}

function Routines({ runs }: { runs: AgentRuns }): JSX.Element {
  const running = anyActive(runs.runs)
  return (
    <div className="flex flex-col gap-3">
      {runs.routines.map(routine => (
        <RoutineCard
          key={routine.key}
          routine={routine}
          busy={{ saving: runs.savingRoutine === routine.key, starting: runs.starting, running }}
          onChange={runs.changeRoutine}
          onStart={runs.start}
          onDelete={runs.deleteRoutine}
        />
      ))}
      <NewRoutineForm
        saving={runs.creating}
        error={runs.createError}
        onCreate={runs.createRoutine}
      />
      {runs.startError && (
        <p role="alert" className="text-primary-ink text-[12px]">
          {runs.startError}
        </p>
      )}
    </div>
  )
}

function History({ orgSlug, runs }: { orgSlug: string; runs: AgentRuns }): JSX.Element {
  return (
    <section aria-label="Recent runs" className="flex flex-col gap-2">
      <h3 className={SECTION_TITLE}>Recent runs</h3>
      {runs.runs.length === 0 ? (
        <p className={MUTED_TEXT}>
          No runs yet. The first one starts on its scheduled day, or now with Run now.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {runs.runs.map(run => (
            <RunRow key={run.id} orgSlug={orgSlug} run={run} />
          ))}
        </ul>
      )}
    </section>
  )
}

/** The Runs tab: the agent's own routines, and everything it did on its own. */
export function RunsPanel({ orgSlug }: RunsPanelProps): JSX.Element {
  const runs = useAgentRuns(orgSlug)
  if (runs.isLoading) return <p className={MUTED_TEXT}>Loading…</p>
  if (runs.loadError) return <p className={MUTED_TEXT}>{runs.loadError}</p>
  return (
    <div className="flex flex-col gap-6">
      {runs.runs.length > 0 && <RunsSummary runs={runs.runs} />}
      <Routines runs={runs} />
      <History orgSlug={orgSlug} runs={runs} />
    </div>
  )
}
