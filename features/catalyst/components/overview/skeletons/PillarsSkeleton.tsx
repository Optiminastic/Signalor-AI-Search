import { Bone } from '@/features/catalyst/components/Bone'
import { CENTER, FRAME, LABEL_GAP, VIEW } from '@/features/catalyst/components/overview/PillarRings'
import { rings } from '@/features/catalyst/components/overview/visibility-rings'

/** Label lengths, so the names read as words and not as a block. */
const LABELS = [92, 108, 124, 128, 90, 142]
/** One per main AI engine. */
const CHIPS = [82, 72, 78, 92]

/** The empty ring tracks with a grey bar where each pillar's name goes. */
function Rings(): JSX.Element {
  const tracks = rings(
    LABELS.map((_, i) => ({ key: `${i}`, label: '', value: 0, color: '' })),
    FRAME,
  )
  return (
    <svg
      aria-hidden
      viewBox={`${VIEW.left} 0 ${VIEW.width} ${VIEW.height}`}
      className="mx-auto block w-full max-w-[420px] animate-pulse motion-reduce:animate-none"
    >
      {tracks.map((ring, i) => (
        <g key={ring.key}>
          <circle
            cx={CENTER.x}
            cy={CENTER.y}
            r={ring.radius}
            fill="none"
            stroke="var(--cat-hover)"
            strokeWidth={FRAME.width}
            strokeDasharray={ring.track.join(' ')}
            transform={`rotate(-90 ${CENTER.x} ${CENTER.y})`}
          />
          <rect
            className="hidden @[330px]:inline"
            x={CENTER.x - LABEL_GAP - (LABELS[i] ?? 90)}
            y={CENTER.y - ring.radius - 4}
            width={LABELS[i] ?? 90}
            height={8}
            rx={4}
            fill="var(--cat-hover)"
          />
        </g>
      ))}
    </svg>
  )
}

/** GEO pillars while they load: the rings, the names, the total and the AI bots. */
export function PillarsSkeleton(): JSX.Element {
  return (
    <>
      <div className="@container">
        <Rings />
        <div className="mt-3 flex flex-col @[330px]:hidden">
          {LABELS.map((width, i) => (
            <span key={i} className="flex h-[27px] items-center justify-between">
              <Bone className="h-3" style={{ width }} />
              <Bone className="h-3 w-6" />
            </span>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-2.5">
        <Bone className="h-5 w-36" />
        <div className="flex flex-wrap gap-1.5">
          {CHIPS.map((width, i) => (
            <Bone key={i} className="h-[21px] rounded-full" style={{ width }} />
          ))}
        </div>
        <Bone className="h-3.5 w-56 max-w-full" />
      </div>
    </>
  )
}
