import { TickBar } from '@/features/catalyst/components/brands/BrandBits'
import { BrandFavicon } from '@/features/catalyst/components/competitors/BrandFavicon'
import { ChangeStatusBadge } from '@/features/catalyst/components/overview/ChangeStatusBadge'
import { overviewColor } from '@/features/catalyst/constants'
import { DOMAIN_CATEGORIES } from '@/features/catalyst/domain-categories'
import { formatShare } from '@/features/catalyst/format-share'
import type { ChangeRow } from '@/features/catalyst/overview-citation-changes'

/** Sources per page. */
export const CHANGES_SHOWN = 10
const LOGO = 20
const TICKS = 20
/** Your site wears your brand's chart colour; everyone else is neutral. */
const YOU = overviewColor(0)
const OTHERS = '#a1a1aa'
const TH = 'px-3 py-2.5 text-left text-[11.5px] font-medium text-[var(--cat-ink-3)]'
const TD = 'px-3 py-2.5'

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

/** "Marketplaces & reviews · 53 citations"; the dot is the type's colour in Domain analysis. */
function SourceMeta({ row }: { row: ChangeRow }): JSX.Element {
  const type = row.category ? DOMAIN_CATEGORIES[row.category] : null
  return (
    <span className="flex min-w-0 items-center gap-1.5 text-[11.5px] text-[var(--cat-ink-3)] tabular-nums">
      {type ? (
        <>
          <span className="size-2 shrink-0 rounded-[2px]" style={{ background: type.color }} />
          <span className="truncate text-[var(--cat-ink-2)]">{type.label}</span>
          <span aria-hidden>·</span>
        </>
      ) : null}
      <span className="shrink-0">
        {row.count} {row.count === 1 ? 'citation' : 'citations'}
      </span>
    </span>
  )
}

/** Logo, domain with a you/competitor chip, then its site type and citation count. */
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
        <SourceMeta row={row} />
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

interface RowProps {
  row: ChangeRow
  rank: number
  top: number
  hasPrevious: boolean
}

function Row({ row, rank, top, hasPrevious }: RowProps): JSX.Element {
  return (
    <tr className="border-t border-[var(--cat-card-border)] text-[13px]">
      <td className={`${TD} w-10 text-[12px] text-[var(--cat-ink-3)] tabular-nums`}>{rank}</td>
      <td className={`${TD} max-w-0`}>
        <SourceCell row={row} />
      </td>
      <td className={TD}>
        <ShareCell row={row} top={top} />
      </td>
      <td className={`${TD} text-right`}>{hasPrevious && <ChangeCell row={row} />}</td>
      <td className={`${TD} text-right`}>
        {hasPrevious && <ChangeStatusBadge status={row.status} />}
      </td>
      <td
        className={`${TD} text-right font-semibold text-[var(--cat-ink)] tabular-nums`}
        title="Share of AI answers that cite this source at least once"
      >
        {row.coverage === null ? '—' : formatShare(row.coverage)}
      </td>
    </tr>
  )
}

/** The sources table: source, share meter, before → now, and status. */
export function CitationChangesTable({
  rows,
  hasPrevious,
  rankFrom = 1,
}: {
  /** The rows on this page. */
  rows: ChangeRow[]
  hasPrevious: boolean
  /** The rank of the first row (16 on page 2). */
  rankFrom?: number
}): JSX.Element {
  const top = Math.max(0, ...rows.map(r => r.share))
  return (
    <table className="w-full min-w-[680px] table-fixed">
      <thead>
        <tr>
          <th className={`${TH} w-10`}>#</th>
          <th className={TH}>Source</th>
          <th className={`${TH} w-[64px] text-right lg:w-[220px]`}>Share of citations</th>
          <th className={`${TH} w-[130px] text-right`}>Change</th>
          <th className={`${TH} w-[120px] text-right`}>Status</th>
          <th className={`${TH} w-[130px] text-right`}>Domain coverage</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <Row key={row.domain} row={row} rank={rankFrom + i} top={top} hasPrevious={hasPrevious} />
        ))}
      </tbody>
    </table>
  )
}
