import { cn } from '@/lib/utils'

import { clamp, cycle, easeOut, parts, place } from '../motion-math'
import { CARD, LINE, PIN } from '../scene-props'
import { useFrame, type Draw } from '../use-frame'

const PAGES = 5
const LINES = ['w-[92%]', 'w-[74%]', 'w-full', 'w-[82%]', 'w-[60%]', 'w-[88%]']
const PAGES_PER_SECOND = 1.15

function setup(root: HTMLElement): Draw {
  const pages = parts(root, 'page')
  const rows = pages.map(page => parts(page, 'row'))
  const [light] = parts(root, 'light')
  return u => {
    const q = u * PAGES_PER_SECOND
    pages.forEach((page, i) => {
      const slot = cycle((i - q) / PAGES) * PAGES
      const depth = slot > PAGES - 1 ? slot - PAGES : slot // below 0: on its way out
      const back = Math.max(0, depth)
      const gone = depth < 0 ? easeOut(-depth) : 0
      place(page, [187 - gone * 300 + back * 13, 256 - back * 11], {
        scale: 1 - back * 0.05,
        opacity: depth > 3.2 ? clamp((4 - depth) * 2) : 1,
        rotate: gone * -12,
      })
      page.style.zIndex = String(10 - Math.ceil(depth))
      rows[i].forEach((row, k) => {
        row.classList.toggle('bg-[#f3b9b1]!', depth <= 0 && cycle(q) * 7 > k)
      })
    })
    place(light, [187, 150 + cycle(q) * 210])
  }
}

/** A stack of pages, read one after the other. */
export function PagesScene(): JSX.Element {
  const root = useFrame(setup)
  return (
    <div ref={root} className="absolute inset-0">
      {Array.from({ length: PAGES }, (_, i) => (
        <div
          key={i}
          data-part="page"
          className={cn(PIN, CARD, 'h-[240px] w-[190px] rounded-[18px] p-[18px]')}
        >
          <span data-part="row" className="block h-16 rounded-[11px] bg-[#f3efec]" />
          {LINES.map(width => (
            <span key={width} data-part="row" className={cn(LINE, 'mt-[13px] h-2', width)} />
          ))}
        </div>
      ))}
      <div
        data-part="light"
        className="border-primary from-primary/0 to-primary/20 absolute top-0 left-0 z-20 h-[54px] w-[214px] rounded-xl border-b-[3px] bg-linear-to-b"
      />
    </div>
  )
}
