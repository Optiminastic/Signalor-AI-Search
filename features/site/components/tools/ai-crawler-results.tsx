import {
  CircleCheck,
  CircleX,
  MinusCircle,
  type LucideIcon,
} from '@/features/site/components/icons'
import { HOME_CARD } from '@/features/site/components/landing/home-styles'
import { CRAWLER_GROUPS } from '@/features/site/lib/ai-crawlers'
import { cn } from '@/features/site/lib/utils'
import type { CrawlerCheckResult, CrawlerCheckRow } from '@/services/free-tools.service'

type Verdict = CrawlerCheckRow['verdict']

const VERDICT: Record<Verdict, { label: string; tone: string; Icon: LucideIcon }> = {
  allowed: { label: 'Allowed', tone: 'bg-success/10 text-success', Icon: CircleCheck },
  partial: { label: 'Partly blocked', tone: 'bg-warning/10 text-warning', Icon: MinusCircle },
  blocked: { label: 'Blocked', tone: 'bg-destructive/10 text-destructive', Icon: CircleX },
}

function VerdictBadge({ verdict }: { verdict: Verdict }): React.JSX.Element {
  const { label, tone, Icon } = VERDICT[verdict]
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold',
        tone,
      )}
    >
      <Icon className="h-3 w-3" aria-hidden />
      {label}
    </span>
  )
}

/** Why this verdict, in words: which group applied and which rule decided it. */
function reason(row: CrawlerCheckRow): string {
  if (!row.group) return 'No rule names this bot or *, so it may crawl.'
  const where = row.group === '*' ? 'the * group' : `its own ${row.group} group`
  if (row.verdict === 'partial') {
    const extra = row.blockedPaths.length - 1
    const more = extra > 0 ? ` and ${extra} more` : ''
    return `Follows ${where}. Kept out of ${row.blockedPaths[0]}${more}.`
  }
  return row.rule ? `Follows ${where}: ${row.rule}` : `Follows ${where}, which blocks nothing.`
}

function BotRow({ row }: { row: CrawlerCheckRow }): React.JSX.Element {
  return (
    <li className="flex items-start justify-between gap-4 py-3">
      <div className="min-w-0">
        <p className="text-foreground font-mono text-[13px] font-semibold">{row.bot}</p>
        <p className="text-muted-foreground mt-0.5 text-xs break-words">{reason(row)}</p>
      </div>
      <VerdictBadge verdict={row.verdict} />
    </li>
  )
}

function Summary({ results }: { results: CrawlerCheckRow[] }): React.JSX.Element {
  const count = (v: Verdict): number => results.filter(r => r.verdict === v).length
  const items: Array<[string, number]> = [
    ['allowed', count('allowed')],
    ['partly blocked', count('partial')],
    ['blocked', count('blocked')],
  ]
  return (
    <p className="text-muted-foreground mt-2 text-sm">
      {items
        .filter(([, n]) => n > 0)
        .map(([label, n]) => `${n} ${label}`)
        .join(' · ')}{' '}
      of {results.length} bots
    </p>
  )
}

interface CrawlerResultsProps {
  data: CrawlerCheckResult
  onReset: () => void
}

export function CrawlerResults({ data, onReset }: CrawlerResultsProps): React.JSX.Element {
  const heading = data.domain ?? 'Your pasted robots.txt'
  return (
    <div className={cn(HOME_CARD, 'mt-5 p-5')}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-foreground truncate text-[15px] font-semibold">{heading}</p>
          <Summary results={data.results} />
        </div>
        <button
          type="button"
          onClick={onReset}
          className="text-muted-foreground hover:text-foreground shrink-0 text-xs font-semibold underline-offset-4 hover:underline"
        >
          Check again
        </button>
      </div>
      {!data.found && (
        <p className="bg-muted text-foreground mt-4 rounded-lg px-3 py-2 text-[13px]">
          {data.domain} has no robots.txt, so every bot may crawl the whole site.
        </p>
      )}
      {CRAWLER_GROUPS.map(group => {
        const rows = data.results.filter(r => r.company === group.company)
        if (!rows.length) return null
        return (
          <div key={group.company} className="border-border mt-4 border-t pt-3">
            <p className="text-muted-foreground text-[11px] font-medium tracking-[0.22em] uppercase">
              {group.company}
            </p>
            <ul className="divide-border divide-y">
              {rows.map(row => (
                <BotRow key={row.bot} row={row} />
              ))}
            </ul>
          </div>
        )
      })}
    </div>
  )
}
