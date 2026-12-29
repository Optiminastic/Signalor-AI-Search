import { Bone } from '@/features/catalyst/components/Bone'

const LINE = 'M0 70 L17 58 L34 63 L51 40 L68 46 L84 26 L100 30'

/** A line chart while it loads: gridlines, a grey line and the dates under it. */
export function SkeletonChart({ height }: { height: number }): JSX.Element {
  return (
    <div className="flex flex-col gap-2" style={{ height }}>
      <div className="relative min-h-0 flex-1">
        {['top-0', 'top-1/3', 'top-2/3', 'top-full'].map(at => (
          <span
            key={at}
            aria-hidden
            className={`absolute inset-x-0 border-t border-[var(--cat-hover)] ${at}`}
          />
        ))}
        <svg
          aria-hidden
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full animate-pulse motion-reduce:animate-none"
        >
          <path
            d={LINE}
            fill="none"
            stroke="var(--cat-track)"
            strokeWidth={3}
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>
      <div className="flex justify-between">
        {['a', 'b', 'c', 'd'].map(key => (
          <Bone key={key} className="h-2.5 w-10" />
        ))}
      </div>
    </div>
  )
}
