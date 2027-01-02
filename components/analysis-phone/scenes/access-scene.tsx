import { cn } from '@/lib/utils'

import { EngineTile, ENGINES } from '../engine-tile'
import { cycle, easeInOut, mix, parts, place } from '../motion-math'
import { PIN } from '../scene-props'
import { useFrame, type Draw } from '../use-frame'

const RINGS = 3
const CORNERS: [number, number][] = [
  [56, 66],
  [319, 66],
  [56, 358],
  [319, 358],
]
const TRIP_SECONDS = 2.75

function setup(root: HTMLElement): Draw {
  const rings = parts(root, 'ring')
  const engines = parts(root, 'engine')
  return u => {
    rings.forEach((ring, i) => {
      const k = cycle(u * 0.45 + i / RINGS)
      place(ring, [187, 212], { scale: 0.45 + k * 0.95, opacity: (1 - k) * 0.9 })
    })
    engines.forEach((engine, i) => {
      const t = cycle(u / TRIP_SECONDS - i * 0.25) * 2.2
      const near = (t < 1 ? easeInOut(t) : easeInOut(2 - t)) * 0.52
      const [x, y] = CORNERS[i]
      place(engine, [mix(x, 187, near), mix(y, 212, near)], { scale: 1 - near * 0.24 })
    })
  }
}

/** The AI tools coming up to the site to see if they are let in. */
export function AccessScene(): JSX.Element {
  const root = useFrame(setup)
  return (
    <div ref={root} className="absolute inset-0">
      {Array.from({ length: RINGS }, (_, i) => (
        <div
          key={i}
          data-part="ring"
          className={cn(PIN, 'size-[230px] rounded-[60px] border-2 border-[#e9a79e]')}
        />
      ))}
      {ENGINES.map(engine => (
        <EngineTile
          key={engine}
          engine={engine}
          part="engine"
          className={cn(PIN, 'size-14 rounded-2xl')}
        />
      ))}
    </div>
  )
}
