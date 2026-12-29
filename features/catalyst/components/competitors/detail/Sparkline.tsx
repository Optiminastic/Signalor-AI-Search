import { RIVAL_COLOR, YOU_COLOR } from '@/features/catalyst/competitor-analysis'

const WIDTH = 96
const HEIGHT = 30
const INSET = 2

function path(values: number[], low: number, span: number): string {
  return values
    .map((v, i) => {
      const x = INSET + (i * (WIDTH - 2 * INSET)) / (values.length - 1)
      const y = HEIGHT - INSET - ((v - low) / span) * (HEIGHT - 2 * INSET)
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')
}

/** Both brands over time, up is better. The numbers beside it carry the values. */
export function Sparkline({ you, rival }: { you: number[]; rival: number[] }): JSX.Element | null {
  if (you.length < 2 || rival.length < 2) return null
  const all = [...you, ...rival]
  const low = Math.min(...all)
  const span = Math.max(...all) - low || 1
  return (
    <svg width={WIDTH} height={HEIGHT} aria-hidden className="hidden shrink-0 @2xl:block">
      <polyline
        pathLength={1}
        className="cat-line"
        points={path(rival, low, span)}
        fill="none"
        stroke={RIVAL_COLOR}
        strokeWidth={2}
      />
      <polyline
        pathLength={1}
        className="cat-line"
        points={path(you, low, span)}
        fill="none"
        stroke={YOU_COLOR}
        strokeWidth={2}
      />
    </svg>
  )
}
