import Link from 'next/link'

import { dashboardHref } from '@/features/catalyst/components/agent-page/dashboard-cards'
import { DashboardCardFrame } from '@/features/catalyst/components/agent-page/DashboardCardFrame'
import { ToolText } from '@/features/catalyst/components/agent-page/ToolText'
import { TickBar } from '@/features/catalyst/components/brands/BrandBits'
import type { DashboardRow, ListCard } from '@/lib/api/agent-mode-cards'

const METER_TICKS = 14
const BADGE =
  'shrink-0 rounded-sm border border-[var(--cat-border)] bg-[var(--cat-hover)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--cat-ink-2)] capitalize'

interface RowProps {
  row: DashboardRow
  href: string | null
}

function RowText({ row, href }: RowProps): JSX.Element {
  const title = `truncate text-[13px] ${row.highlight ? 'font-semibold' : 'font-medium'} text-[var(--cat-ink)]`
  return (
    <div className="min-w-0 flex-1">
      {href ? (
        <Link href={href} className={`${title} hover:text-primary-ink block`}>
          <ToolText>{row.title}</ToolText>
        </Link>
      ) : (
        <p className={title}>
          <ToolText>{row.title}</ToolText>
        </p>
      )}
      {row.subtitle && (
        <p className="mt-0.5 truncate text-[12px] text-[var(--cat-ink-3)]">{row.subtitle}</p>
      )}
    </div>
  )
}

function Row({ row, href }: RowProps): JSX.Element {
  return (
    <li
      className={`flex items-center gap-3 px-3.5 py-2.5 ${row.highlight ? 'bg-[#e04a3d]/[0.05]' : ''}`}
    >
      <RowText row={row} href={href} />
      {row.pct !== undefined && (
        <span className="shrink-0">
          <TickBar value={Math.round(row.pct)} ticks={METER_TICKS} />
        </span>
      )}
      {row.value && (
        <span className="shrink-0 text-[12.5px] font-medium text-[var(--cat-ink-2)] tabular-nums">
          {row.value}
        </span>
      )}
      {row.badge && <span className={BADGE}>{row.badge}</span>}
    </li>
  )
}

interface DashboardListCardProps {
  card: ListCard
  orgSlug: string
  href: string | null
}

/** Rows from one dashboard area: prompts, competitors, recommendations, tasks and the like. */
export function DashboardListCard({ card, orgSlug, href }: DashboardListCardProps): JSX.Element {
  const note = card.more > 0 ? `+${card.more} more` : undefined
  return (
    <DashboardCardFrame title={card.title} href={href} note={note}>
      <ul className="divide-y divide-[var(--cat-border)]">
        {card.rows.map(row => (
          <Row key={row.title} row={row} href={dashboardHref(orgSlug, row.link)} />
        ))}
      </ul>
    </DashboardCardFrame>
  )
}
