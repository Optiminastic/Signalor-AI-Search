import { Bone } from '@/features/catalyst/components/Bone'

const LINES = ['w-5/6', 'w-2/3', 'w-3/4', 'w-1/2']

/** Site errors while they load: three counts, the worst findings and the link counts. */
export function ErrorsSkeleton(): JSX.Element {
  return (
    <>
      <div className="grid gap-4 @2xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] @2xl:items-start">
        <div className="grid grid-cols-3 gap-2">
          {['a', 'b', 'c'].map(key => (
            <Bone key={key} className="h-16 rounded-xl" />
          ))}
        </div>
        <div className="flex flex-col divide-y divide-[var(--cat-card-border)]">
          {LINES.map(width => (
            <div key={width} className="flex h-[33px] items-center gap-2.5">
              <Bone className="size-1.5 rounded-full" />
              <Bone className={`h-3 shrink ${width}`} />
            </div>
          ))}
        </div>
      </div>
      <div className="mt-auto flex items-center justify-between border-t border-[var(--cat-card-border)] pt-3">
        <Bone className="h-3 w-48" />
        <Bone className="h-3 w-12" />
      </div>
    </>
  )
}
