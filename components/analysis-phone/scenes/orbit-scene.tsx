import { cn } from '@/lib/utils'

import { EngineTile, ENGINES } from '../engine-tile'
import { clamp, cycle, easeOut, mix, parts, place } from '../motion-math'
import { PIN } from '../scene-props'
import { useFrame, type Draw } from '../use-frame'

const DOTS = 16
const RADIUS = 132
const QUARTER = Math.PI / 2

function onCircle(angle: number, radius: number): [number, number] {
  return [187 + Math.cos(angle) * radius, 212 + Math.sin(angle) * radius]
}

function setup(root: HTMLElement): Draw {
  const engines = parts(root, 'engine')
  const dots = parts(root, 'dot')
  return u => {
    const turn = u * 0.55
    engines.forEach((engine, i) => {
      const out = easeOut(u * 2 - i * 0.2)
      const pulse = 0.08 * Math.max(0, Math.sin(u * 5 - i * QUARTER))
      place(engine, onCircle(turn + i * QUARTER, RADIUS * out), { scale: out * (1 + pulse) })
    })
    dots.forEach((dot, i) => {
      const question = i < DOTS / 2 // the other half are answers coming back
      const k = cycle(u * 0.9 + i * 0.31)
      const angle = turn + (i % 4) * QUARTER + (question ? 0.09 : -0.09)
      const strength = Math.sin(k * Math.PI)
      place(dot, onCircle(angle, question ? mix(52, 98, k) : mix(98, 52, k)), {
        scale: 0.5 + 0.5 * strength,
        opacity: strength * clamp(u * 2 - 0.8),
      })
    })
  }
}

/** The four AI tools around the brand: questions go out, answers come back. */
export function OrbitScene(): JSX.Element {
  const root = useFrame(setup)
  return (
    <div ref={root} className="absolute inset-0">
      <div className="absolute top-20 left-[55px] size-[264px] rounded-full border-2 border-[#f0c0b8]" />
      {Array.from({ length: DOTS }, (_, i) => (
        <span
          key={i}
          data-part="dot"
          className={cn(
            PIN,
            'size-2.5 rounded-full',
            i < DOTS / 2 ? 'bg-primary-strong' : 'bg-[#f0958a]',
          )}
        />
      ))}
      {ENGINES.map(engine => (
        <EngineTile
          key={engine}
          engine={engine}
          part="engine"
          className={cn(PIN, 'size-16 rounded-[18px]')}
        />
      ))}
    </div>
  )
}
