import { tileChange, tileValue } from '@/features/catalyst/components/agent-page/dashboard-cards'
import { DashboardCardFrame } from '@/features/catalyst/components/agent-page/DashboardCardFrame'
import { Delta } from '@/features/catalyst/components/Delta'
import type { DashboardTile, MetricsCard } from '@/lib/api/agent-mode-cards'

interface TileProps {
  tile: DashboardTile
}

function Tile({ tile }: TileProps): JSX.Element {
  const change = tileChange(tile)
  return (
    <div className="min-w-0 bg-[var(--cat-card)] px-3.5 py-3">
      <dt className="truncate text-[11.5px] text-[var(--cat-ink-3)]">{tile.label}</dt>
      <dd className="mt-1 flex items-baseline gap-2">
        <span className="text-[20px] leading-none font-semibold tracking-tight text-[var(--cat-ink)] tabular-nums">
          {tileValue(tile)}
        </span>
        {change && <Delta positive={change.positive}>{change.text}</Delta>}
      </dd>
    </div>
  )
}

interface DashboardMetricsCardProps {
  card: MetricsCard
  href: string | null
}

/** Headline figures from one dashboard area, as tiles (the change is vs the previous period). */
export function DashboardMetricsCard({ card, href }: DashboardMetricsCardProps): JSX.Element {
  return (
    <DashboardCardFrame title={card.title} href={href}>
      {/* The 1px gap over the border colour draws the dividers between tiles. */}
      <dl className="grid grid-cols-2 gap-px bg-[var(--cat-border)] sm:grid-cols-4">
        {card.tiles.map(tile => (
          <Tile key={tile.label} tile={tile} />
        ))}
      </dl>
    </DashboardCardFrame>
  )
}
