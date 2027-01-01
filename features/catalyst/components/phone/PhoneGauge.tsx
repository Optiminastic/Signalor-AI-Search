const WIDTH = 240
const STROKE = 20
const RADIUS = 100
const BASE = 122
const PATH = `M${WIDTH / 2 - RADIUS} ${BASE}A${RADIUS} ${RADIUS} 0 0 1 ${WIDTH / 2 + RADIUS} ${BASE}`

interface PhoneGaugeProps {
  /** 0-100; null while there is no number. */
  value: number | null
  text: string
  color: string
}

/** A half circle filled to the percentage, with the number inside it. */
export function PhoneGauge({ value, text, color }: PhoneGaugeProps): JSX.Element {
  const arc = { d: PATH, fill: 'none', strokeWidth: STROKE, strokeLinecap: 'round' as const }
  return (
    <div className="relative mx-auto w-full max-w-[272px]">
      <svg viewBox={`0 0 ${WIDTH} 134`} className="block w-full" aria-hidden>
        <path {...arc} stroke="var(--cat-hover)" />
        {value !== null && value > 0 && (
          <path {...arc} stroke={color} pathLength={100} strokeDasharray={`${value} 200`} />
        )}
      </svg>
      <p className="absolute inset-x-0 bottom-[10%] text-center text-[50px] leading-none font-bold tracking-[-0.05em] tabular-nums">
        {text}
      </p>
    </div>
  )
}
