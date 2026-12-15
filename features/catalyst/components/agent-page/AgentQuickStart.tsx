import { ArrowUpRight, CalendarDays, Eye, History, Swords, type LucideIcon } from 'lucide-react'

interface QuickStart {
  icon: LucideIcon
  title: string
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

const CARD =
  'group flex items-start gap-3 rounded-xl border border-[var(--cat-border)] bg-[var(--cat-content)]/85 p-3 text-left transition-[border-color,background-color] hover:border-[var(--cat-ink-3)] hover:bg-[var(--cat-content)] focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none disabled:opacity-50'

function StarterCard({
  item,
  onPick,
  disabled,
}: { item: QuickStart } & AgentQuickStartProps): JSX.Element {
  const Icon = item.icon
  return (
    <button type="button" disabled={disabled} onClick={() => onPick(item.prompt)} className={CARD}>
      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[var(--cat-hover)] text-[var(--cat-ink-2)] transition-colors group-hover:text-[var(--cat-ink)]">
        <Icon size={15} strokeWidth={1.9} aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[13px] font-semibold text-[var(--cat-ink)]">{item.title}</span>
        <span className="mt-0.5 block text-[12px] leading-snug text-[var(--cat-ink-2)]">
          {item.description}
        </span>
      </span>
      <ArrowUpRight
        size={14}
        strokeWidth={2}
        aria-hidden="true"
        className="mt-0.5 shrink-0 text-[var(--cat-ink-3)] opacity-0 transition-opacity group-hover:opacity-100"
      />
    </button>
  )
}

/** Quick-start cards under the composer; picking one sends its question. */
export function AgentQuickStart({ onPick, disabled }: AgentQuickStartProps): JSX.Element {
  return (
    <section aria-label="Ask the agent" className="w-full">
      <h2 className="mb-2 text-[11px] font-semibold tracking-wider text-[var(--cat-ink-3)] uppercase">
        Ask the agent
      </h2>
      <div className="cat-stagger grid gap-2 sm:grid-cols-2">
        {QUICK_STARTS.map(item => (
          <StarterCard key={item.title} item={item} onPick={onPick} disabled={disabled} />
        ))}
      </div>
    </section>
  )
}
