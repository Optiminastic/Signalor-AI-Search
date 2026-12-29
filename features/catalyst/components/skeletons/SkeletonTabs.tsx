import { Bone } from '@/features/catalyst/components/Bone'

const WIDTHS = ['w-16', 'w-24', 'w-20', 'w-24', 'w-16', 'w-20']

/** A row of underline tabs, on the grey page. */
export function SkeletonTabs({ count }: { count: number }): JSX.Element {
  return (
    <div className="flex h-9 items-center gap-6 overflow-hidden border-b border-[var(--cat-border)]">
      {Array.from({ length: count }, (_, i) => (
        <Bone key={i} onPage className={`h-3.5 ${WIDTHS[i % WIDTHS.length]}`} />
      ))}
    </div>
  )
}
