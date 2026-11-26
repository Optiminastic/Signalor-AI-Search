import {
  barCenter,
  labelStep,
  PAD_BOTTOM,
  type Frame,
} from '@/features/catalyst/components/overview/stacked-bars'

const PILL_HEIGHT = 20
const PILL_PAD = 8
/** Rough width of one 11.5px label character, to size the pill without measuring. */
const CHAR_WIDTH = 6.4
const PILL_FILL = '#18181b'

interface ChartXLabelsProps {
  labels: string[]
  frame: Frame
  active: number
  /** 'pill' sets the active date in a dark pill (line view); 'bold' just emphasises it. */
  highlight: 'bold' | 'pill'
}

function ActivePill({ text, x, y }: { text: string; x: number; y: number }): JSX.Element {
  const width = text.length * CHAR_WIDTH + PILL_PAD * 2
  return (
    <g>
      <rect
        x={x - width / 2}
        y={y - PILL_HEIGHT / 2 - 4}
        width={width}
        height={PILL_HEIGHT}
        rx={PILL_HEIGHT / 2}
        fill={PILL_FILL}
      />
      <text x={x} y={y} fontSize={11.5} fontWeight={600} textAnchor="middle" fill="#ffffff">
        {text}
      </text>
    </g>
  )
}

/** The analysis dates under the plot, thinned so they never crowd; the active one stands out. */
export function ChartXLabels({ labels, frame, active, highlight }: ChartXLabelsProps): JSX.Element {
  const step = labelStep(labels.length)
  const y = frame.height - PAD_BOTTOM + 20
  const pill = highlight === 'pill'
  return (
    <g>
      {labels.map((text, i) => {
        const on = i === active
        if ((on && pill) || (i % step !== 0 && !on)) return null
        return (
          <text
            key={i}
            x={barCenter(i, frame)}
            y={y}
            fontSize={11.5}
            textAnchor="middle"
            fill={on ? 'var(--cat-ink)' : 'var(--cat-ink-3)'}
            fontWeight={on ? 600 : 400}
          >
            {text}
          </text>
        )
      })}
      {pill && labels[active] !== undefined && (
        <ActivePill text={labels[active] ?? ''} x={barCenter(active, frame)} y={y} />
      )}
    </g>
  )
}
