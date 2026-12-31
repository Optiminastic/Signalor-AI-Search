import { cn } from '@/lib/utils'

import { easeInOut, easeOut, mix, parts, place } from '../motion-math'
import { CARD, LINE, PIN } from '../scene-props'
import { useFrame, type Draw } from '../use-frame'

const ROWS = [
  { from: 2, title: 'w-[92%]', note: 'w-1/2' },
  { from: 0, title: 'w-[74%]', note: 'w-[62%]' },
  { from: 3, title: 'w-[84%]', note: 'w-2/5' },
  { from: 1, title: 'w-[66%]', note: 'w-[54%]' },
]
const AGAIN_SECONDS = 4.5

function setup(root: HTMLElement): Draw {
  const rows = parts(root, 'row')
  return u =>
    rows.forEach((row, i) => {
      const t = u % AGAIN_SECONDS
      const shown = u < AGAIN_SECONDS ? easeOut(u * 2.2 - i * 0.2) : 1
      // Sorts itself, holds, then shuffles back for the next round.
      const sorted = easeInOut(t * 1.3 - 1.5) - easeInOut((t - AGAIN_SECONDS + 0.7) * 1.6)
      const swing = Math.sin(sorted * Math.PI) * (i % 2 ? 14 : -14)
      place(row, [187 + swing, 150 + mix(ROWS[i].from, i, sorted) * 68], {
        scale: 0.95 + 0.05 * shown,
        opacity: shown,
      })
    })
}

/** Tasks putting themselves in order. */
export function PlanScene(): JSX.Element {
  const root = useFrame(setup)
  return (
    <div ref={root} className="absolute inset-0">
      {ROWS.map(({ from, title, note }, i) => (
        <div
          key={from}
          data-part="row"
          className={cn(
            PIN,
            CARD,
            'flex h-[58px] w-[303px] items-center gap-[13px] rounded-[17px] px-4',
          )}
        >
          <span className="text-primary-ink grid size-[30px] shrink-0 place-items-center rounded-full bg-[#fbe6e2] text-[15px] font-semibold">
            {i + 1}
          </span>
          <span className="flex-1 space-y-[9px]">
            <span className={cn(LINE, 'h-2', title)} />
            <span className={cn(LINE, 'h-1.5 bg-[#efecea]', note)} />
          </span>
        </div>
      ))}
    </div>
  )
}
