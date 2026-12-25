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
  Eye,
  Globe,
  Lightbulb,
  PenLine,
  Settings2,
  Timer,
  Zap,
  type LucideIcon,
} from '@/lib/icons'

interface ReplyStepsProps {
  steps: { tool: string; ok: boolean }[]
  /** "Thought for 12s", shown as the first line when known. */
  thought?: string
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

const LINE = 'flex items-center gap-2 text-[12.5px] leading-snug text-[var(--cat-ink-2)]'

function StepLine({ step }: { step: ToolStep }): JSX.Element {
  const Icon = FAMILY_ICON[toolFamily(step.tool)]
  return (
    <li className={LINE}>
      <Icon size={13} aria-hidden="true" className="shrink-0 text-[var(--cat-ink-3)]" />
      <span
        className={`min-w-0 truncate ${step.ok ? '' : 'line-through decoration-[var(--cat-ink-3)]'}`}
      >
        {toolLabel(step.tool)}
        {step.times > 1 ? `, ${String(step.times)} times` : ''}
      </span>
      {!step.ok && <span className="shrink-0 text-[var(--cat-ink-3)]">did not work</span>}
    </li>
  )
}

/**
 * What the agent did for a reply, as a quiet note: how long it thought, then one line
 * per tool in plain words. A tool that did not work says so; the same tool run several
 * times in a row is one line with a count.
 */
export function ReplySteps({ steps, thought }: ReplyStepsProps): JSX.Element {
  return (
    <ol className="flex max-w-xl flex-col gap-2 rounded-lg border border-[var(--cat-border)] px-3.5 py-3">
      {thought && <li className="text-[12.5px] text-[var(--cat-ink-3)]">{thought}</li>}
      {foldSteps(steps).map((step, index) => (
        <StepLine key={`${step.tool}-${String(index)}`} step={step} />
      ))}
    </ol>
  )
}
