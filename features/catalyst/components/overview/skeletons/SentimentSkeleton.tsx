import { Bone } from '@/features/catalyst/components/Bone'
import { GAUGE } from '@/features/catalyst/components/overview/sentiment-gauge'

/** The empty half ring with its score and change. */
function HalfRing(): JSX.Element {
  return (
    <div className="relative mx-auto shrink-0" style={{ width: GAUGE.width, height: GAUGE.height }}>
      <svg
        aria-hidden
        width={GAUGE.width}
        height={GAUGE.height}
        className="animate-pulse motion-reduce:animate-none"
      >
        <path
          d={GAUGE.arc}
          fill="none"
          stroke="var(--cat-hover)"
          strokeWidth={GAUGE.stroke}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-2">
        <Bone className="h-6 w-12" />
        <Bone className="h-3 w-16" />
      </div>
    </div>
  )
}

/** AI Sentiment while it loads: the empty half ring, the tone split and a bar per engine. */
export function SentimentSkeleton(): JSX.Element {
  return (
    <>
      <HalfRing />
      <div className="grid grid-cols-4 gap-3 border-t border-[var(--cat-card-border)] pt-3">
        {['a', 'b', 'c', 'd'].map(key => (
          <div key={key} className="flex flex-col items-center gap-2">
            <Bone className="h-[17px] w-10" />
            <Bone className="h-3 w-full max-w-14" />
            <Bone className="h-3 w-full max-w-12" />
          </div>
        ))}
      </div>
      <div className="flex flex-1 flex-col justify-around gap-2.5">
        {['a', 'b', 'c', 'd'].map(key => (
          <div key={key} className="flex h-[18px] items-center gap-2.5">
            <Bone className="size-3.5" />
            <Bone className="h-3 w-[72px]" />
            <Bone className="h-2 min-w-0 flex-1 shrink rounded-full" />
            <Bone className="h-3 w-9" />
          </div>
        ))}
      </div>
    </>
  )
}
