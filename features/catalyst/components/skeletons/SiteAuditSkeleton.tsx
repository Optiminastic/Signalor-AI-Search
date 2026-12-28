import { Bone } from '@/features/catalyst/components/Bone'
import { SkeletonCard } from '@/features/catalyst/components/skeletons/SkeletonCard'
import { SkeletonTable } from '@/features/catalyst/components/skeletons/SkeletonTable'

/** One pillar: its name, both scores, two bars and the check behind them. */
function Tile(): JSX.Element {
  return (
    <div className="flex h-[202px] flex-col gap-3 rounded-xl border border-[var(--cat-border)] p-4">
      <Bone className="h-3 w-28 max-w-full" />
      <Bone className="h-6 w-20" />
      <Bone className="h-1.5 rounded-full" />
      <Bone className="h-1.5 rounded-full" />
      <Bone className="mt-2 h-3 w-full" />
      <Bone className="h-3 w-16" />
      <Bone className="h-3 w-20" />
    </div>
  )
}

/** A competitor's Site audit tab: ten pillars, then which AI bots get in. */
export function SiteAuditSkeleton(): JSX.Element {
  return (
    <>
      <SkeletonCard titled>
        <div className="@container">
          <div className="grid grid-cols-[minmax(0,1fr)] gap-3 @md:grid-cols-2 @4xl:grid-cols-5">
            {Array.from({ length: 10 }, (_, i) => (
              <Tile key={i} />
            ))}
          </div>
        </div>
      </SkeletonCard>
      <SkeletonCard titled>
        <SkeletonTable rows={6} columns={['w-20', 'w-20']} row="h-10" />
      </SkeletonCard>
    </>
  )
}
