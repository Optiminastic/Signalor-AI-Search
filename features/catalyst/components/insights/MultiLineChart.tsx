import { ChartFrame } from '@/features/catalyst/components/ChartFrame'
import type { TrendSeries } from '@/hooks/useInsights'

const W = 680
const DEFAULT_H = 180
const PAD_L = 30
const PAD_R = 8
const PAD_T = 8
const PAD_B = 20
const TICKS = [0, 25, 50, 75, 100]

function plotH(height: number): number {
  return height - PAD_T - PAD_B
}

/** 0 maps to the bottom gridline, so a zero series sits flat on the baseline. */
function yOf(value: number, height: number): number {
  return PAD_T + (1 - Math.max(0, Math.min(100, value)) / 100) * plotH(height)
}

/** Chart size in viewBox units. A narrower width keeps labels readable in small columns. */
interface Size {
  width: number
  height: number
}

function xOf(index: number, count: number, width: number): number {
  const plotW = width - PAD_L - PAD_R
  if (count <= 1) return PAD_L + plotW / 2
  return PAD_L + (index / (count - 1)) * plotW
}

function linePoints(points: number[], { width, height }: Size): string {
  return points
    .map((v, i) => `${xOf(i, points.length, width).toFixed(1)},${yOf(v, height).toFixed(1)}`)
    .join(' ')
}

function GridLines({ width, height }: Size): JSX.Element {
  return (
    <>
      {TICKS.map(tick => (
        <g key={tick}>
          <line
            x1={PAD_L}
            x2={width - PAD_R}
            y1={yOf(tick, height)}
            y2={yOf(tick, height)}
            stroke="var(--cat-grid)"
          />
          <text
            x={PAD_L - 6}
            y={yOf(tick, height) + 3}
            fontSize={9}
            textAnchor="end"
            fill="var(--cat-ink-3)"
          >
            {tick}
          </text>
        </g>
      ))}
    </>
  )
}

/** The first and last labels align to the plot's edges so they're never clipped. */
function anchorFor(index: number, count: number): 'start' | 'middle' | 'end' {
  if (count <= 1) return 'middle'
  if (index === 0) return 'start'
  return index === count - 1 ? 'end' : 'middle'
}

/** At most ~6 labels, thinned by a fixed step so the axis never crowds. */
function XLabels({ labels, width, height }: Size & { labels: string[] }): JSX.Element {
  const step = labels.length <= 6 ? 1 : Math.ceil(labels.length / 6)
  return (
    <>
      {/* Positioned from the label's own index. This used to thin the list first
          and then recover the index with `labels.indexOf(label)`, which returns
          the FIRST match — so once a label repeated (a year of weeks puts "Aug
          10" on the axis twice) the later one was drawn on top of the earlier
          one's tick. */}
      {labels.map((label, i) => {
        if (!label || i % step !== 0) return null
        return (
          <text
            key={i}
            x={xOf(i, labels.length, width)}
            y={height - 6}
            fontSize={9}
            textAnchor={anchorFor(i, labels.length)}
            fill="var(--cat-ink-3)"
          >
            {label}
          </text>
        )
      })}
    </>
  )
}

function SeriesLine({ s, size }: { s: TrendSeries; size: Size }): JSX.Element {
  return (
    <g className="cat-fill">
      <polyline
        points={linePoints(s.points, size)}
        fill="none"
        stroke={s.color}
        strokeWidth={2}
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
      {s.points.map((v, i) => (
        <circle
          key={i}
          cx={xOf(i, s.points.length, size.width)}
          cy={yOf(v, size.height)}
          r={2.5}
          fill="var(--color-background-primary-default)"
          stroke={s.color}
          strokeWidth={1.5}
        />
      ))}
    </g>
  )
}

interface MultiLineChartProps {
  series: TrendSeries[]
  xLabels: string[]
  /** viewBox height; the SVG scales to its container width at this aspect ratio. */
  height?: number
  /** viewBox width (default 680). Use a smaller one in narrow columns so labels stay legible. */
  width?: number
}

/** Multi-series 0-100% line chart (inline SVG, no chart lib). */
export function MultiLineChart({
  series,
  xLabels,
  height = DEFAULT_H,
  width = W,
}: MultiLineChartProps): JSX.Element {
  const size = { width, height }
  return (
    <ChartFrame>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full">
        <GridLines {...size} />
        <XLabels labels={xLabels} {...size} />
        {series.map(s => (
          <SeriesLine key={s.key} s={s} size={size} />
        ))}
      </svg>
    </ChartFrame>
  )
}
