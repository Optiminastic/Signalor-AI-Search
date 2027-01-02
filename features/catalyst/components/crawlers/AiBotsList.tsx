import { botState, robotsNote } from '@/features/catalyst/geo-pillars'
import type { GeoBot } from '@/lib/api/geo-pillars'

function BotLine({ bot, showStatus }: { bot: GeoBot; showStatus: boolean }): JSX.Element {
  const state = botState(bot)
  return (
    <li className="flex items-center gap-3 py-1.5 text-[12.5px]">
      <span className="size-1.5 shrink-0 rounded-full" style={{ background: state.color }} />
      <span className="w-[130px] shrink-0 font-medium text-[var(--cat-ink)]">{bot.bot}</span>
      {/* A status, not a link: the hint says what it means. */}
      <span title={state.hint} className="shrink-0 cursor-help" style={{ color: state.color }}>
        {state.label}
      </span>
      {showStatus && bot.status !== null && bot.access !== 'unknown' && (
        <span className="shrink-0 font-mono text-[12px] text-[var(--cat-ink-3)]">
          HTTP {bot.status}
        </span>
      )}
      <span className="ml-auto hidden truncate text-[var(--cat-ink-3)] sm:block">
        {robotsNote(bot)}
      </span>
    </li>
  )
}

/** Each AI bot: what it got when it visited the homepage, and robots.txt's rule for it. */
export function AiBotsList({
  bots,
  showStatus = false,
}: {
  bots: GeoBot[]
  /** Adds the answer the site gave, for whoever fixes it. */
  showStatus?: boolean
}): JSX.Element {
  if (bots.length === 0) {
    return <p className="text-[12.5px] text-[var(--cat-ink-3)]">Checked with your GEO pillars.</p>
  }
  return (
    <ul className="flex flex-col divide-y divide-[var(--cat-border)]">
      {bots.map(b => (
        <BotLine key={b.bot} bot={b} showStatus={showStatus} />
      ))}
    </ul>
  )
}
