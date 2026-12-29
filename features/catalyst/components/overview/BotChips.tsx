import Link from 'next/link'

import { overviewEngines, type BotEngine } from '@/features/catalyst/bot-engines'
import { BotEngineLogo } from '@/features/catalyst/components/BotEngineLogo'

interface BotChipsProps {
  engines: BotEngine[]
  /** The page that lists every bot. */
  href: string
}

/** One chip per main AI engine; one whose bots can't get the page says so. */
export function BotChips({ engines, href }: BotChipsProps): JSX.Element | null {
  const { shown, more } = overviewEngines(engines)
  if (engines.length === 0) return null
  return (
    <ul className="flex flex-wrap items-center gap-1.5">
      {shown.map(({ engine, bots, state, getsIn }) => (
        <li
          key={engine}
          title={`${bots.map(b => b.bot).join(', ')}: ${state.label}. ${state.hint}`}
          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--cat-hover)]/60 py-0.5 pr-2.5 pl-1 text-[11.5px] text-[var(--cat-ink)]"
        >
          <BotEngineLogo engine={engine} />
          {engine}
          {getsIn ? (
            <span className="sr-only">: {state.label}</span>
          ) : (
            <span style={{ color: state.color }}>· {state.label}</span>
          )}
        </li>
      ))}
      {more > 0 && (
        <li>
          <Link href={href} className="px-1 text-[11.5px] text-[var(--cat-ink-3)] hover:underline">
            and {more} more
          </Link>
        </li>
      )}
    </ul>
  )
}
