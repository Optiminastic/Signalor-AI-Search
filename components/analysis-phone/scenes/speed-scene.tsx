import { cn } from '@/lib/utils'

import { cycle, parts, place, scatter } from '../motion-math'
import { CARD, LINE, PIN } from '../scene-props'
import { useFrame, type Draw } from '../use-frame'

const STREAKS = 16
const PAGE_HEIGHTS = [70, 330, 130, 372, 46, 290]

function setup(root: HTMLElement): Draw {
  const streaks = parts(root, 'streak')
  const pages = parts(root, 'page')
  streaks.forEach((streak, i) => {
    streak.style.width = `${70 + scatter(i + 4) * 120}px`
    streak.style.height = `${3 + scatter(i) * 3}px`
  })
  return u => {
    streaks.forEach((streak, i) => {
      const k = cycle(u * (1 + scatter(i + 2) * 0.9) + scatter(i + 7))
      place(streak, [500 - k * 640, 28 + i * 24.5], { opacity: 0.2 + 0.6 * scatter(i + 1) })
    })
    pages.forEach((page, i) => {
      const k = cycle(u * 0.75 + i / pages.length)
      place(page, [450 - k * 530, PAGE_HEIGHTS[i]], {
        scale: 0.8 + 0.35 * Math.sin(k * Math.PI),
        rotate: -7 + k * 5,
      })
    })
  }
}

/** Pages rushing past the brand's logo. */
export function SpeedScene(): JSX.Element {
  const root = useFrame(setup)
  return (
    <div ref={root} className="absolute inset-0">
      {Array.from({ length: STREAKS }, (_, i) => (
        <span key={i} data-part="streak" className={cn(PIN, 'rounded-full bg-[#ee9f95]')} />
      ))}
      {PAGE_HEIGHTS.map(y => (
        <div
          key={y}
          data-part="page"
          className={cn(PIN, CARD, 'h-[72px] w-[58px] rounded-[10px] p-[7px]')}
        >
          <span className="block h-5 rounded-[5px] bg-[#f0a49b]" />
          <span className={cn(LINE, 'mt-[7px] h-[5px]')} />
          <span className={cn(LINE, 'mt-[5px] h-[5px] w-2/3')} />
        </div>
      ))}
    </div>
  )
}
