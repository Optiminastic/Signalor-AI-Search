import type { AccountBrand } from '@/lib/api/account-settings'

const W = 110
const H = 40
const PAD = 5

/** AI visibility over the last weeks, scaled to its own range. Needs two weeks to draw. */
export function VisibilityLine({
  points,
}: {
  points: AccountBrand['visibility_trend']
}): JSX.Element | null {
  if (points.length < 2) return null
  const values = points.map(p => p.value)
  const low = Math.min(...values)
  const range = Math.max(...values) - low || 1
  const at = (v: number, i: number): [number, number] => [
    PAD + (i / (values.length - 1)) * (W - PAD * 2),
    H - PAD - ((v - low) / range) * (H - PAD * 2),
  ]
  const spots = values.map(at)
  const [x, y] = spots[spots.length - 1] as [number, number]
  const words = `AI visibility over ${points.length} weeks: ${values.map(v => `${v}%`).join(', ')}`
  return (
    <svg width={W} height={H} role="img" aria-label={words} className="shrink-0">
      <title>{words}</title>
      <polyline
        pathLength={1}
        className="cat-line"
        points={spots.map(p => p.join(',')).join(' ')}
        fill="none"
        stroke="#e04a3d"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <circle className="cat-late" cx={x} cy={y} r={3.5} fill="#e04a3d" />
    </svg>
  )
}
