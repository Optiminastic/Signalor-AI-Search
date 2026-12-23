import { CalendarDays, Eye, History, Swords, type LucideIcon } from 'lucide-react'

interface QuickStart {
  icon: LucideIcon
  title: string
  /** What the starter shows, for the tooltip and screen readers. */
  description: string
  prompt: string
}

/** Starters the agent can answer from its tools (positioning, plan, progress, activity). */
const QUICK_STARTS: QuickStart[] = [
  {
    icon: Eye,
    title: 'Why AI ignores us',
    description: 'Where ChatGPT, Gemini, Claude and Perplexity leave this brand out.',
    prompt: 'Why are AI engines not mentioning us?',
  },
  {
    icon: Swords,
    title: 'Who wins instead',
    description: 'The brands AI answers recommend, and the sites they cite.',
    prompt: 'Which competitors do AI answers recommend instead of us, and why?',
  },
  {
    icon: CalendarDays,
    title: "This month's plan",
    description: 'What the agent will publish and pitch, week by week.',
    prompt: 'What is the agent doing this month?',
  },
  {
    icon: History,
    title: 'What it did',
    description: 'The latest pages, pitches and results, with outcomes.',
    prompt: 'What has the agent done recently, and did it work?',
  },
]

interface AgentQuickStartProps {
  onPick: (prompt: string) => void
  disabled: boolean
}

const CHIP =
  'inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-[var(--cat-border)] bg-[var(--cat-card)] px-3 text-[12.5px] font-medium text-[var(--cat-ink-2)] transition-colors hover:border-[var(--cat-ink-3)] hover:text-[var(--cat-ink)] focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none disabled:opacity-50'

/** Starter questions as chips under the composer; picking one sends its question. */
export function AgentQuickStart({ onPick, disabled }: AgentQuickStartProps): JSX.Element {
  return (
    <ul
      aria-label="Questions to start with"
      className="-mt-3 flex w-full flex-wrap justify-center gap-1.5"
    >
      {QUICK_STARTS.map(({ icon: Icon, title, description, prompt }) => (
        <li key={title}>
          <button
            type="button"
            disabled={disabled}
            title={description}
            onClick={() => onPick(prompt)}
            className={CHIP}
          >
            <Icon size={14} strokeWidth={1.9} aria-hidden="true" />
            {title}
          </button>
        </li>
      ))}
    </ul>
  )
}
