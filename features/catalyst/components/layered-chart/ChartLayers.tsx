import type { ChartSeries } from '@/features/catalyst/components/layered-chart/chart-types'
import {
  PAD,
  xAt,
  yAt,
  type Plot,
} from '@/features/catalyst/components/prompt-tracker/detail/overview/trend-chart-geometry'

interface LayersProps {
  series: ChartSeries[]
  plot: Plot
}

type Point = [number, number]

/** The line's corners. With one check it runs level to the right edge. */
function corners(values: number[], plot: Plot): Point[] {
  const found = values.map((v, i): Point => [xAt(i, plot), yAt(v, plot)])
  const [only] = found
  if (found.length === 1 && only) return [only, [plot.width - PAD.right, only[1]]]
  return found
}

const joined = (points: Point[]): string =>
  points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')

function Dot({ x, y, color }: { x: number; y: number; color: string }): JSX.Element {
  return <circle cx={x} cy={y} r={4.5} fill={color} stroke="var(--cat-card)" strokeWidth={2} />
}

function Area({
  points,
  color,
  plot,
}: {
  points: Point[]
  color: string
  plot: Plot
}): JSX.Element {
  const floor = yAt(0, plot)
  const first = points[0]?.[0] ?? 0
  const last = points[points.length - 1]?.[0] ?? 0
  return (
    <polygon
      className="cat-late"
      points={`${first},${floor} ${joined(points)} ${last},${floor}`}
      fill={color}
      opacity={0.1}
    />
  )
}

function Line({ line, points }: { line: ChartSeries; points: Point[] }): JSX.Element {
  const look = {
    points: joined(points),
    fill: 'none',
    stroke: line.color,
    strokeWidth: line.isBrand ? 2.5 : 2,
    strokeLinejoin: 'round',
    strokeLinecap: 'round',
  } as const
  if (line.values.length > 1) return <polyline {...look} pathLength={1} className="cat-line" />
  // Dotted: nothing was measured past the first check.
  const [x, y] = points[0] ?? [0, 0]
  return (
    <g className="cat-late">
      <polyline {...look} strokeDasharray="0.1 6" />
      <Dot x={x} y={y} color={line.color} />
    </g>
  )
}

/** Every tint first, then every line, so no tint covers a line. Yours goes on top. */
export function ChartLayers({ series, plot }: LayersProps): JSX.Element {
  const ordered = [...series].sort((a, b) => Number(a.isBrand) - Number(b.isBrand))
  return (
    <g>
      {ordered.map(s => (
        <Area key={s.name} points={corners(s.values, plot)} color={s.color} plot={plot} />
      ))}
      {ordered.map(s => (
        <Line key={s.name} line={s} points={corners(s.values, plot)} />
      ))}
    </g>
  )
}

/** The hovered day: a rule down the plot and a dot on every line. */
export function ChartCrosshair({
  index,
  series,
  plot,
}: LayersProps & { index: number }): JSX.Element {
  const x = xAt(index, plot)
  return (
    <g pointerEvents="none">
      <line x1={x} x2={x} y1={PAD.top} y2={yAt(0, plot)} stroke="var(--cat-ink-3)" />
      {series.map(s => (
        <Dot key={s.name} x={x} y={yAt(s.values[index] ?? 0, plot)} color={s.color} />
      ))}
    </g>
  )
}
