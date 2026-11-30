import {
  gridValues,
  PAD_LEFT,
  PAD_RIGHT,
  yOfValue,
  type Frame,
} from '@/features/catalyst/components/overview/stacked-bars'

/** Horizontal gridlines with their % labels on the left. */
export function ChartGrid({ frame }: { frame: Frame }): JSX.Element {
  return (
    <g>
      {gridValues(frame.max).map(v => (
        <g key={v}>
          <line
            x1={PAD_LEFT}
            x2={frame.width - PAD_RIGHT}
            y1={yOfValue(v, frame)}
            y2={yOfValue(v, frame)}
            stroke="var(--cat-grid)"
          />
          <text
            x={PAD_LEFT - 10}
            y={yOfValue(v, frame) + 4}
            fontSize={11}
            textAnchor="end"
            fill="var(--cat-ink-3)"
          >
            {v}%
          </text>
        </g>
      ))}
    </g>
  )
}
