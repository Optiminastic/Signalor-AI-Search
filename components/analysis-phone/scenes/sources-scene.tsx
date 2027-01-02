import { cn } from '@/lib/utils'

import { EngineTile, ENGINES } from '../engine-tile'
import { clamp, cycle, easeInOut, mix, parts, place, scatter } from '../motion-math'
import { CARD, LINE, PIN } from '../scene-props'
import { useFrame, type Draw } from '../use-frame'

const SITES = 10
const DOT_COLORS = ['bg-[#f0a49b]', 'bg-[#e9c46a]', 'bg-[#8fbf9f]', 'bg-[#93b7dd]', 'bg-[#b9a3d9]']
const columnX = (i: number): number => 60 + (i % ENGINES.length) * 85

function setup(root: HTMLElement): Draw {
  const engines = parts(root, 'engine')
  const sites = parts(root, 'site')
  return u => {
    engines.forEach((engine, i) => {
      place(engine, [columnX(i), 66], { scale: 1 + 0.09 * Math.max(0, Math.sin(u * 4 - i * 1.4)) })
    })
    sites.forEach((site, i) => {
      const age = u * 0.36 - i / SITES
      const k = cycle(age)
      const sway = Math.sin(k * Math.PI) * (i % 2 ? 1 : -1) * (30 + scatter(i + 9) * 40)
      place(
        site,
        [mix(columnX(i), 187, easeInOut(k)) + sway, mix(98, 350, k * k * 0.55 + k * 0.45)],
        {
          scale: k > 0.82 ? clamp((1 - k) / 0.18) : clamp(k / 0.12),
          opacity: age > 0 ? clamp(k * 8) * clamp((1 - k) * 7) : 0,
        },
      )
    })
  }
}

/** The websites behind the answers dropping down to the brand. */
export function SourcesScene(): JSX.Element {
  const root = useFrame(setup)
  return (
    <div ref={root} className="absolute inset-0">
      {Array.from({ length: SITES }, (_, i) => (
        <div
          key={i}
          data-part="site"
          className={cn(PIN, CARD, 'flex h-8 w-[98px] items-center gap-2 rounded-2xl px-[11px]')}
        >
          <span className={cn('size-[13px] rounded-full', DOT_COLORS[i % DOT_COLORS.length])} />
          <span className={cn(LINE, 'h-1.5 flex-1')} />
        </div>
      ))}
      {ENGINES.map(engine => (
        <EngineTile
          key={engine}
          engine={engine}
          part="engine"
          className={cn(PIN, 'size-[54px] rounded-[15px]')}
        />
      ))}
    </div>
  )
}
