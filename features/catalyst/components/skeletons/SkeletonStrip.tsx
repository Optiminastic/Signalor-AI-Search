import { Bone } from '@/features/catalyst/components/Bone'

interface SkeletonStripProps {
  count: number
  /** A third line under each number. */
  note?: boolean
}

/** Numbers side by side in one card, like StatStrip, while they load. */
export function SkeletonStrip({ count, note = false }: SkeletonStripProps): JSX.Element {
  return (
    <div className="cat-card-edge overflow-hidden rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)]">
      <div className="-mt-px -ml-px flex flex-wrap">
        {Array.from({ length: count }, (_, i) => (
          <div
            key={i}
            className="flex min-w-[150px] flex-1 basis-[150px] flex-col gap-2.5 border-t border-l border-[var(--cat-border)] px-4 py-4 @2xl:px-5"
          >
            <Bone className="h-3 w-24" />
            <Bone className="h-[22px] w-20" />
            {note && <Bone className="h-3 w-20" />}
          </div>
        ))}
      </div>
    </div>
  )
}
