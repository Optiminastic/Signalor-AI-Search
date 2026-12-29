import { Bone } from '@/features/catalyst/components/Bone'

const NAMES = ['w-24', 'w-32', 'w-20', 'w-28', 'w-36']

interface SkeletonBarsProps {
  rows: number
  /** Row height, e.g. "h-9". */
  row?: string
}

/** Labelled meters while they load: a name, a bar and a number per row. */
export function SkeletonBars({ rows, row = 'h-8' }: SkeletonBarsProps): JSX.Element {
  return (
    <div>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className={`flex items-center gap-3 ${row}`}>
          <span className="w-36 shrink">
            <Bone className={`h-3 max-w-full ${NAMES[i % NAMES.length]}`} />
          </span>
          <Bone className="h-2.5 min-w-0 flex-1 shrink" />
          <Bone className="h-3 w-10" />
        </div>
      ))}
    </div>
  )
}
