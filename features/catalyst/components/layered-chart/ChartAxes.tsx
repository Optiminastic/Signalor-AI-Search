import {
  PAD,
  shortDate,
  xAt,
  xLabelIndexes,
  yAt,
  type Plot,
} from '@/features/catalyst/components/prompt-tracker/detail/overview/trend-chart-geometry'

const TEXT = { fontSize: 11.5, fill: 'var(--cat-ink-3)' }
const EDGE = 30

/** The first and last dates stay inside the chart instead of being cut off. */
function anchor(x: number, plot: Plot): 'start' | 'middle' | 'end' {
  if (x < PAD.left + EDGE) return 'start'
  return x > plot.width - PAD.right - EDGE ? 'end' : 'middle'
}

/** A dot per check under the plot, the newest one dark. */
function CheckDots({ plot }: { plot: Plot }): JSX.Element {
  const last = plot.times.length - 1
  return (
    <g>
      {plot.times.map((time, i) => (
        <circle
          key={time}
          cx={xAt(i, plot)}
          cy={yAt(0, plot) + 12}
          r={2.75}
          fill={i === last ? 'var(--cat-ink)' : 'var(--cat-ink-3)'}
          opacity={i === last ? 1 : 0.4}
        />
      ))}
    </g>
  )
}

interface ChartAxesProps {
  plot: Plot
  ticks: number[]
  unit: string
}

/** Gridlines with their values on the right, a dot per check, and the dates. */
export function ChartAxes({ plot, ticks, unit }: ChartAxesProps): JSX.Element {
  const right = plot.width - PAD.right
  const dateY = plot.height - 5
  return (
    <g>
      {ticks.map(t => (
        <g key={t}>
          <line
            x1={PAD.left}
            x2={right}
            y1={yAt(t, plot)}
            y2={yAt(t, plot)}
            stroke="var(--cat-grid)"
          />
          <text {...TEXT} x={right + 9} y={yAt(t, plot) + 4}>
            {t}
            {unit}
          </text>
        </g>
      ))}
      <CheckDots plot={plot} />
      {xLabelIndexes(plot).map(i => (
        <text key={i} {...TEXT} x={xAt(i, plot)} y={dateY} textAnchor={anchor(xAt(i, plot), plot)}>
          {shortDate(plot.times[i] ?? 0)}
        </text>
      ))}
      {plot.times.length === 1 && (
        <text {...TEXT} x={right} y={dateY} textAnchor="end">
          Next check
        </text>
      )}
    </g>
  )
}
