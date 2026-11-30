import { TickBar } from '@/features/catalyst/components/brands/BrandBits'
import { BrandFavicon } from '@/features/catalyst/components/competitors/BrandFavicon'
import { overviewColor } from '@/features/catalyst/constants'
import type { ChangeRow, ChangeStatus } from '@/features/catalyst/overview-citation-changes'
import { ArrowDownRight, ArrowUpRight, Minus, Sparkles } from '@/lib/icons'

/** Rows shown per tab. */
export const CHANGES_SHOWN = 8
const LOGO = 20
const TICKS = 20
/** Your site wears your brand's chart colour; everyone else is neutral. */
const YOU = overviewColor(0)
const OTHERS = '#a1a1aa'
const TH = 'px-3 py-2.5 text-left text-[11.5px] font-medium text-[var(--cat-ink-3)]'
const TD = 'px-3 py-2.5'

/** Status badges: icon + word + tint, never colour alone. */
const STATUS: Record<ChangeStatus, { label: string; icon: typeof Minus; className: string }> = {
  new: {
    label: 'New',
    icon: Sparkles,
    className: 'bg-[#e8f0fe] text-[#2756b8] dark:bg-[#1e2a44] dark:text-[#8fb3ff]',
  },
  increased: {
    label: 'Increased',
    icon: ArrowUpRight,
    className: 'bg-[#e7f6ec] text-[#15803d] dark:bg-[#15291d] dark:text-[#4ade80]',
  },
  decreased: {
    label: 'Decreased',
    icon: ArrowDownRight,
    className: 'bg-[#fdecea] text-[#c13b2f] dark:bg-[#2e1816] dark:text-[#f87171]',
  },
  stable: {
    label: 'Stable',
    icon: Minus,
    className: 'bg-[var(--cat-hover)] text-[var(--cat-ink-2)]',
  },
}
const UP = 'text-[#15803d] dark:text-[#4ade80]'
const DOWN = 'text-[#c13b2f] dark:text-[#f87171]'

function Chip({ children, tone }: { children: string; tone: 'you' | 'neutral' }): JSX.Element {
  const look =
    tone === 'you'
      ? 'bg-[#e8f0fe] text-[#2756b8] dark:bg-[#1e2a44] dark:text-[#8fb3ff]'
      : 'bg-[var(--cat-hover)] text-[var(--cat-ink-2)]'
  return (
    <span className={`shrink-0 rounded px-1.5 py-px text-[10.5px] font-medium ${look}`}>
      {children}
    </span>
  )
}

/** Logo, domain with a you/competitor chip, and the citation count underneath. */
function SourceCell({ row }: { row: ChangeRow }): JSX.Element {
  return (
    <span className="flex min-w-0 items-center gap-3">
      <BrandFavicon
        domain={row.domain}
        name={row.domain}
        color={row.isBrand ? YOU : OTHERS}
        size={LOGO}
      />
      <span className="min-w-0">
        <span className="flex min-w-0 items-center gap-2">
          <span className="truncate font-medium text-[var(--cat-ink)]">{row.domain}</span>
          {row.isBrand && <Chip tone="you">You</Chip>}
          {row.isCompetitor && <Chip tone="neutral">Competitor</Chip>}
        </span>
        <span className="block text-[11.5px] text-[var(--cat-ink-3)] tabular-nums">
          {row.count} {row.count === 1 ? 'citation' : 'citations'}
        </span>
      </span>
    </span>
  )
}

/** The share as a tick meter (against the most-cited source) beside its value. */
function ShareCell({ row, top }: { row: ChangeRow; top: number }): JSX.Element {
  return (
    <span className="flex items-center justify-end gap-3">
      <span className="hidden lg:block">
        <TickBar
          value={top > 0 ? Math.round((row.share / top) * 100) : 0}
          ticks={TICKS}
          showValue={false}
          color={row.isBrand ? YOU : OTHERS}
        />
      </span>
      <span className="w-[46px] text-right font-semibold text-[var(--cat-ink)] tabular-nums">
        {row.share}%
      </span>
    </span>
  )
}

/** Colour and sign for a move in points. */
function changeLook(change: number): { tone: string; sign: string } {
  if (change > 0) return { tone: UP, sign: '+' }
  if (change < 0) return { tone: DOWN, sign: '-' }
  return { tone: 'text-[var(--cat-ink-3)]', sign: '' }
}

/** Where the share was, where it is, and the move in points. */
function ChangeCell({ row }: { row: ChangeRow }): JSX.Element {
  if (row.previousShare === null || row.change === null) {
    return <span className="text-[12px] text-[var(--cat-ink-3)]">Not cited before</span>
  }
  const { tone, sign } = changeLook(row.change)
  return (
    <span className="flex flex-col items-end leading-tight tabular-nums">
      <span
        className={`text-[12.5px] font-semibold ${tone}`}
      >{`${sign}${Math.abs(row.change)} pts`}</span>
      <span className="text-[11px] text-[var(--cat-ink-3)]">
        {row.previousShare}% → {row.share}%
      </span>
    </span>
  )
}

function StatusBadge({ status }: { status: ChangeStatus }): JSX.Element {
  const { label, icon: Icon, className } = STATUS[status]
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11.5px] font-medium ${className}`}
    >
      <Icon size={12} strokeWidth={2.4} />
      {label}
    </span>
  )
}

interface RowProps {
  row: ChangeRow
  rank: number
  top: number
  hasPrevious: boolean
}

function Row({ row, rank, top, hasPrevious }: RowProps): JSX.Element {
  return (
    <tr className="border-t border-[var(--cat-card-border)] text-[13px] transition-colors hover:bg-[var(--cat-hover)]/60">
      <td className={`${TD} w-10 text-[12px] text-[var(--cat-ink-3)] tabular-nums`}>{rank}</td>
      <td className={`${TD} max-w-0`}>
        <SourceCell row={row} />
      </td>
      <td className={TD}>
        <ShareCell row={row} top={top} />
      </td>
      <td className={`${TD} text-right`}>{hasPrevious && <ChangeCell row={row} />}</td>
      <td className={`${TD} text-right`}>{hasPrevious && <StatusBadge status={row.status} />}</td>
    </tr>
  )
}

/** The sources table: source, share meter, before → now, and status. */
export function CitationChangesTable({
  rows,
  hasPrevious,
}: {
  rows: ChangeRow[]
  hasPrevious: boolean
}): JSX.Element {
  const top = Math.max(0, ...rows.map(r => r.share))
  return (
    <table className="w-full min-w-[560px] table-fixed">
      <thead>
        <tr>
          <th className={`${TH} w-10`}>#</th>
          <th className={TH}>Source</th>
          <th className={`${TH} w-[64px] text-right lg:w-[220px]`}>Share of citations</th>
          <th className={`${TH} w-[130px] text-right`}>Change</th>
          <th className={`${TH} w-[120px] text-right`}>Status</th>
        </tr>
      </thead>
      <tbody>
        {rows.slice(0, CHANGES_SHOWN).map((row, i) => (
          <Row key={row.domain} row={row} rank={i + 1} top={top} hasPrevious={hasPrevious} />
        ))}
      </tbody>
    </table>
  )
}
