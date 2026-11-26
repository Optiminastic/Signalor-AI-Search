import { engineColor } from '@/features/catalyst/constants'
import { engineLabel } from '@/features/catalyst/engine-logos'
import type { EngineEntry } from '@/features/catalyst/overview-engines'

const SIZE = 148
const STROKE = 20
const RADIUS = (SIZE - STROKE) / 2
const CIRCUMFERENCE = 2 * Math.PI * RADIUS
/** Surface gap between segments, so neighbours never touch (secondary encoding for CVD). */
const GAP = 3
const DIMMED = 0.3

interface EngineDonutProps {
  /** Strongest first; colours follow this order. */
  engines: EngineEntry[]
  /** Your average visibility, shown in the centre. */
  average: number
  /** The engine being read; null shows the average. */
  active: number | null
  onActive: (index: number | null) => void
}

interface Arc {
  length: number
  offset: number
}

/** Each engine's arc, sized by its share of your visibility across engines, gaps removed. */
export function donutArcs(values: number[]): Arc[] {
  const total = values.reduce((sum, v) => sum + v, 0)
  let start = 0
  return values.map(v => {
    const full = total > 0 ? (v / total) * CIRCUMFERENCE : 0
    const arc = { length: Math.max(0, full - GAP), offset: -start }
    start += full
    return arc
  })
}

interface ArcPathProps {
  arc: Arc
  color: string
  dimmed: boolean
  onEnter: () => void
}

/** One engine's segment of the ring. */
function ArcPath({ arc, color, dimmed, onEnter }: ArcPathProps): JSX.Element {
  return (
    <circle
      cx={SIZE / 2}
      cy={SIZE / 2}
      r={RADIUS}
      fill="none"
      stroke={color}
      strokeWidth={STROKE}
      strokeDasharray={`${arc.length} ${CIRCUMFERENCE}`}
      strokeDashoffset={arc.offset}
      opacity={dimmed ? DIMMED : 1}
      className="transition-opacity duration-150"
      onPointerEnter={onEnter}
    />
  )
}

/** The number in the ring's hole. */
function Centre({ value, label }: { value: number; label: string }): JSX.Element {
  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
      <span className="text-[22px] leading-none font-semibold text-[var(--cat-ink)] tabular-nums">
        {`${value}%`}
      </span>
      <span className="mt-1 max-w-[90px] truncate text-[11px] text-[var(--cat-ink-3)]">
        {label}
      </span>
    </div>
  )
}

/** A ring split by engine, your average (or the engine being read) in the centre. */
export function EngineDonut({ engines, average, active, onActive }: EngineDonutProps): JSX.Element {
  const arcs = donutArcs(engines.map(e => e.value))
  const reading = active === null ? undefined : engines[active]
  return (
    <div
      className="relative shrink-0"
      style={{ width: SIZE, height: SIZE }}
      onPointerLeave={() => onActive(null)}
    >
      <svg width={SIZE} height={SIZE} className="-rotate-90" aria-hidden>
        {arcs.map((arc, i) => (
          <ArcPath
            key={engines[i]?.engine ?? i}
            arc={arc}
            color={engineColor(i)}
            dimmed={active !== null && active !== i}
            onEnter={() => onActive(i)}
          />
        ))}
      </svg>
      <Centre
        value={reading ? reading.value : average}
        label={reading ? engineLabel(reading.engine) : 'average'}
      />
    </div>
  )
}
