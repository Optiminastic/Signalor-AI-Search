import { RUN_STATUS, type RunTone } from '@/features/catalyst/agent-runs'
import type { RunStatus } from '@/lib/api/agent-mode-runs'

/** Same tints as the other Agent mode pills; the word carries the meaning, not the colour. */
const LOOK: Record<RunTone, string> = {
  neutral: 'bg-[var(--cat-hover)] text-[var(--cat-ink-2)]',
  progress: 'bg-[#e0ecff] text-[#1d4ed8] dark:bg-[#18233b] dark:text-[#93c5fd]',
  success: 'bg-[#e7f6ec] text-[#15803d] dark:bg-[#15291d] dark:text-[#4ade80]',
  attention: 'bg-[#fef3c7] text-[#92400e] dark:bg-[#2b2210] dark:text-[#fbbf24]',
  danger: 'bg-[#fdecec] text-[#b42318] dark:bg-[#2d1414] dark:text-[#f87171]',
}

interface RunStatusPillProps {
  status: RunStatus
}

export function RunStatusPill({ status }: RunStatusPillProps): JSX.Element {
  const meta = RUN_STATUS[status]
  return (
    <span
      className={`inline-flex shrink-0 rounded-md px-2 py-0.5 text-[11.5px] font-medium ${LOOK[meta.tone]}`}
    >
      {meta.label}
    </span>
  )
}
