import { TickBar } from '@/features/catalyst/components/brands/BrandBits'
import { Card } from '@/features/catalyst/components/Card'
import { CardHead } from '@/features/catalyst/components/CardHead'
import type { CommunityGroup } from '@/lib/api/agent-mode-community'

interface CommunitiesCardProps {
  title: string
  groups: CommunityGroup[]
}

const MAX_ROWS = 8

/** Where the threads live (subreddits), most AI-cited first. */
export function CommunitiesCard({ title, groups }: CommunitiesCardProps): JSX.Element {
  const top = Math.max(1, ...groups.map(g => g.threads))
  return (
    <Card draw="communities">
      <CardHead title={title} />
      {groups.length === 0 ? (
        <p className="py-3 text-[12.5px] text-[var(--cat-ink-3)]">No communities found yet.</p>
      ) : (
        <ul className="flex flex-col gap-2.5 pt-1">
          {groups.slice(0, MAX_ROWS).map(g => (
            <li key={g.name} className="flex flex-col gap-1">
              <span className="flex items-baseline justify-between gap-2 text-[12.5px]">
                <span className="truncate font-medium text-[var(--cat-ink)]">{g.name}</span>
                <span className="shrink-0 text-[var(--cat-ink-3)] tabular-nums">
                  {g.threads} threads · {g.cited} cited
                </span>
              </span>
              <TickBar value={(g.threads / top) * 100} showValue={false} />
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
