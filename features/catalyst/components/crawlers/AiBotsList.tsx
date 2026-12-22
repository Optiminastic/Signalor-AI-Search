'use client'

import { botAccess, BOT_ACCESS } from '@/features/catalyst/ai-readiness'
import type { AiReadiness } from '@/lib/api/siteAuditGeo'

interface AiBotsListProps {
  bots: AiReadiness['bots']
  robots: AiReadiness['robots']
}

/** robots.txt's verdict for one bot, as a short note. */
function robotsNote(bot: string, robots: AiReadiness['robots']): string {
  if (robots.bots_blocked.includes(bot)) return 'robots.txt blocks it'
  if (robots.bots_partial.includes(bot)) return 'robots.txt blocks part of the site'
  if (robots.bots_allowed.includes(bot)) return 'robots.txt allows it'
  return robots.found ? 'Not named in robots.txt' : 'No robots.txt'
}

/** Each AI crawler fetched live as itself: what it got, plus robots.txt's rule for it. */
export function AiBotsList({ bots, robots }: AiBotsListProps): JSX.Element {
  return (
    <ul className="flex flex-col divide-y divide-[var(--cat-border)]">
      {bots.map(b => {
        const access = BOT_ACCESS[botAccess(b)]
        return (
          <li key={b.bot} className="flex items-center gap-3 py-1.5 text-[12.5px]">
            <span className="size-1.5 shrink-0 rounded-full" style={{ background: access.color }} />
            <span className="w-[130px] shrink-0 font-medium text-[var(--cat-ink)]">{b.bot}</span>
            {/* A status, not a link: the hint says what it means. */}
            <span title={access.hint} className="cursor-help" style={{ color: access.color }}>
              {access.label}
            </span>
            <span className="text-[var(--cat-ink-3)] tabular-nums">
              {b.status ? `HTTP ${b.status}` : '-'}
            </span>
            <span className="ml-auto truncate text-[var(--cat-ink-3)]">
              {robotsNote(b.bot, robots)}
            </span>
          </li>
        )
      })}
    </ul>
  )
}
