import { drawDelay } from '@/features/catalyst/draw'

const TICKS = 24

/** The dashboard's tick meter, stretched to its card. */
export function Ticks({ percent }: { percent: number }): JSX.Element {
  const filled = percent > 0 ? Math.max(1, Math.round((percent / 100) * TICKS)) : 0
  return (
    <div className="flex gap-0.5" aria-hidden>
      {Array.from({ length: TICKS }, (_, i) => (
        <span
          key={i}
          style={drawDelay((i / TICKS) * 500)}
          className={`cat-tick h-3.5 flex-1 rounded-[1px] ${i < filled ? 'bg-[#e04a3d]' : 'bg-[var(--cat-control-border)]'}`}
        />
      ))}
    </div>
  )
}
