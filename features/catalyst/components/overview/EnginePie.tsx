'use client'

import { EngineLogo } from '@/features/catalyst/components/EngineLogo'
import {
  LABEL_HEIGHT,
  labelSpots,
  pieWedges,
  wedgePath,
  type LabelSpot,
  type Point,
  type Wedge,
} from '@/features/catalyst/components/overview/engine-pie'
import { engineColor } from '@/features/catalyst/constants'
import { engineLabel } from '@/features/catalyst/engine-logos'
import type { EngineEntry } from '@/features/catalyst/overview-engines'
import { useElementSize } from '@/hooks/useElementSize'

const HEIGHT = 220
const MAX_RADIUS = 84
/** Room kept each side of the pie for the labels. */
const LABEL_ROOM = 110
const DIMMED = 0.3

interface EnginePieProps {
  /** Strongest first; colours follow this order. */
  engines: EngineEntry[]
  active: number | null
  onActive: (index: number | null) => void
}

function Label({
  entry,
  spot,
  dimmed,
}: {
  entry: EngineEntry
  spot: LabelSpot
  dimmed: boolean
}): JSX.Element {
  const right = spot.side === 'right'
  return (
    <div
      className={`absolute flex flex-col transition-opacity duration-150 ${right ? 'items-start' : 'items-end text-right'}`}
      style={{
        top: spot.y - LABEL_HEIGHT / 2,
        height: LABEL_HEIGHT,
        ...(right ? { left: spot.x } : { right: `calc(100% - ${spot.x}px)` }),
        opacity: dimmed ? DIMMED : 1,
      }}
    >
      <span className="text-[24px] leading-none font-semibold tracking-tight text-[var(--cat-ink)] tabular-nums">
        {entry.value}
        <span className="ml-0.5 align-top text-[11px] font-medium text-[var(--cat-ink-3)]">%</span>
      </span>
      <span className="mt-1 flex items-center gap-1.5 text-[11px] whitespace-nowrap text-[var(--cat-ink-3)]">
        <EngineLogo name={entry.engine} size={13} />
        <span className="font-medium text-[var(--cat-ink-2)]">{engineLabel(entry.engine)}</span>
        <span>
          #{entry.rank} of {entry.of}
        </span>
      </span>
    </div>
  )
}

interface PieSvgProps {
  width: number
  center: Point
  wedges: Wedge[]
  spots: LabelSpot[]
  engines: EngineEntry[]
  dim: (index: number) => boolean
  onActive: (index: number | null) => void
}

/** The wedges and their leader lines. */
function PieSvg({
  width,
  center,
  wedges,
  spots,
  engines,
  dim,
  onActive,
}: PieSvgProps): JSX.Element {
  return (
    <svg width={width} height={HEIGHT} aria-hidden className="absolute inset-0">
      {spots.map((spot, i) => (
        <polyline
          key={`line-${engines[i]?.engine ?? i}`}
          points={spot.line.map(p => `${p.x},${p.y}`).join(' ')}
          fill="none"
          stroke="var(--cat-ink-3)"
          strokeWidth={1}
          opacity={dim(i) ? DIMMED : 0.7}
        />
      ))}
      {wedges.map((wedge, i) => (
        <path
          key={engines[i]?.engine ?? i}
          d={wedgePath(center, wedge)}
          fill={engineColor(i)}
          stroke="var(--cat-card)"
          strokeWidth={2}
          strokeLinejoin="round"
          opacity={dim(i) ? DIMMED : 1}
          className="transition-opacity duration-150"
          onPointerEnter={() => onActive(i)}
        />
      ))}
    </svg>
  )
}

/**
 * The editorial pie: a wedge per engine, angled by its share of your visibility
 * and reaching further out the stronger it is, with big labels on leader lines.
 */
export function EnginePie({ engines, active, onActive }: EnginePieProps): JSX.Element {
  const [box, { width }] = useElementSize<HTMLDivElement>()
  const radius = Math.max(56, Math.min(MAX_RADIUS, HEIGHT / 2 - 20, width / 2 - LABEL_ROOM))
  const center = { x: width / 2, y: HEIGHT / 2 }
  const wedges = pieWedges(
    engines.map(e => e.value),
    radius,
  )
  const spots = labelSpots(wedges, { center, fullRadius: radius, height: HEIGHT })
  const dim = (i: number): boolean => active !== null && active !== i
  return (
    <div
      ref={box}
      className="relative w-full"
      style={{ height: HEIGHT }}
      onPointerLeave={() => onActive(null)}
    >
      {width > 0 && (
        <PieSvg
          width={width}
          center={center}
          wedges={wedges}
          spots={spots}
          engines={engines}
          dim={dim}
          onActive={onActive}
        />
      )}
      {width > 0 &&
        spots.map((spot, i) => {
          const entry = engines[i]
          return entry ? (
            <Label key={entry.engine} entry={entry} spot={spot} dimmed={dim(i)} />
          ) : null
        })}
    </div>
  )
}
