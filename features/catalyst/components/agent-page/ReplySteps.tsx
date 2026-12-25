import {
  foldSteps,
  toolFamily,
  toolLabel,
  type ToolFamily,
  type ToolStep,
} from '@/features/catalyst/agent-tool-labels'
import {
  Blocks,
  Bookmark,
  CalendarDays,
  CheckCircle2,
  Eye,
  Globe,
  Lightbulb,
  PenLine,
  Settings2,
  Timer,
  XCircle,
  Zap,
  type LucideIcon,
} from '@/lib/icons'

interface ReplyStepsProps {
  steps: { tool: string; ok: boolean }[]
}

/** One icon per kind of work, from the app's own filled set. */
const FAMILY_ICON: Record<ToolFamily, LucideIcon> = {
  read: Eye,
  web: Globe,
  knowledge: Lightbulb,
  write: PenLine,
  plan: CalendarDays,
  memory: Bookmark,
  check: Zap,
  app: Blocks,
  routine: Timer,
  settings: Settings2,
}

function StepRow({ step }: { step: ToolStep }): JSX.Element {
  const Icon = FAMILY_ICON[toolFamily(step.tool)]
  const Status = step.ok ? CheckCircle2 : XCircle
  return (
    <li className="flex items-center gap-2.5 px-3 py-2 text-[12.5px]">
      <Icon size={14} aria-hidden="true" className="shrink-0 text-[var(--cat-ink-3)]" />
      <span className="min-w-0 flex-1 truncate text-[var(--cat-ink)]">{toolLabel(step.tool)}</span>
      {step.times > 1 && (
        <span className="shrink-0 text-[11.5px] text-[var(--cat-ink-3)] tabular-nums">
          {step.times} times
        </span>
      )}
      <Status
        size={14}
        role="img"
        aria-label={step.ok ? 'Done' : 'Did not work'}
        className={`shrink-0 ${step.ok ? 'text-success' : 'text-[var(--cat-ink-3)]'}`}
      />
    </li>
  )
}

/**
 * What the agent did for a reply, in order: one row per tool with its kind of work,
 * its name in plain words and whether it worked. The same tool run several times in
 * a row is one row with a count.
 */
export function ReplySteps({ steps }: ReplyStepsProps): JSX.Element {
  return (
    <ol className="max-w-md divide-y divide-[var(--cat-border-soft)] rounded-md border border-[var(--cat-border)] bg-[var(--cat-card)]">
      {foldSteps(steps).map((step, index) => (
        <StepRow key={`${step.tool}-${String(index)}`} step={step} />
      ))}
    </ol>
  )
}
