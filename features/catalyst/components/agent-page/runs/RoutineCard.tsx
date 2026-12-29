'use client'

import { WEEKDAYS } from '@/features/catalyst/agent-runs'
import {
  MUTED_TEXT,
  PANEL,
} from '@/features/catalyst/components/agent-page/approvals/approval-styles'
import { PlanSwitch } from '@/features/catalyst/components/plan/PlanSwitch'
import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { ToolbarSelect } from '@/features/catalyst/components/ToolbarSelect'
import type { AgentRoutine, RoutineChange } from '@/lib/api/agent-mode-runs'
import { Play } from '@/lib/icons'

interface RoutineCardProps {
  routine: AgentRoutine
  busy: { saving: boolean; starting: boolean; running: boolean }
  onChange: (key: string, change: RoutineChange) => void
  onStart: (key: string) => void
  /** Deletes the routine; only offered for one the owner wrote. */
  onDelete: (key: string) => void
}

const WEEKDAY_OPTIONS = WEEKDAYS.map((label, index) => ({ value: String(index), label }))

function describe(routine: AgentRoutine): string {
  const day = WEEKDAYS[routine.weekday]
  if (routine.custom) {
    return routine.enabled ? `Every ${day}: ${routine.instruction}` : `Off: ${routine.instruction}`
  }
  return routine.enabled
    ? `Every ${day}, the agent reads your latest signals and adds evidence-backed tasks to your calendar.`
    : 'Switched off. The agent won’t review your signals on its own until you switch it back on.'
}

/** What the routine is allowed to do. The server decides this, never the routine's text. */
function limits(routine: AgentRoutine): string {
  if (routine.custom && !routine.canPlan) return 'It can only read and report. It changes nothing.'
  return 'It can only read and add up to 5 tasks. Nothing is sent or published without your approval.'
}

function DeleteButton({ onDelete }: { onDelete: () => void }): JSX.Element {
  return (
    <button
      type="button"
      onClick={onDelete}
      className="ml-auto h-[34px] rounded-md px-2.5 text-[12.5px] text-[var(--cat-ink-3)] hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)] focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none"
    >
      Delete
    </button>
  )
}

/** One routine: what it does, on or off, which day, and "Run now". */
export function RoutineCard(props: RoutineCardProps): JSX.Element {
  const { routine, busy, onChange, onStart, onDelete } = props
  const startLabel = busy.running ? 'Working…' : 'Run now'
  return (
    <section aria-label={routine.title} className={`${PANEL} flex flex-col gap-3 p-4`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex max-w-xl flex-col gap-1">
          <h3 className="text-[14px] font-semibold text-[var(--cat-ink)]">{routine.title}</h3>
          <p className={MUTED_TEXT}>{describe(routine)}</p>
          <p className="text-[11.5px] text-[var(--cat-ink-3)]">{limits(routine)}</p>
        </div>
        <PlanSwitch
          label="On"
          on={routine.enabled}
          onChange={enabled => !busy.saving && onChange(routine.key, { enabled })}
        />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <ToolbarSelect
          label="Day of the week"
          value={String(routine.weekday)}
          options={WEEKDAY_OPTIONS}
          onChange={value => onChange(routine.key, { weekday: Number(value) })}
        />
        <PrimaryButton
          icon={Play}
          disabled={busy.starting || busy.running}
          onClick={() => onStart(routine.key)}
        >
          {startLabel}
        </PrimaryButton>
        {routine.custom && <DeleteButton onDelete={() => onDelete(routine.key)} />}
      </div>
    </section>
  )
}
