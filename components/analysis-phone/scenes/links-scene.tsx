import { cn } from '@/lib/utils'

import { easeInOut, easeOut, mix, parts, place, scatter } from '../motion-math'
import { CARD, LINE, PIN } from '../scene-props'
import { useFrame, type Draw } from '../use-frame'

const CENTRE: [number, number] = [187, 206]
const NEAR = 6
const FAR = 10
const PER_SECOND = 5.2

interface PageNode {
  at: [number, number]
  /** Where its link comes from. */
  from: [number, number]
}

function around(angle: number, [rx, ry]: [number, number]): [number, number] {
  return [
    Math.round(CENTRE[0] + Math.cos(angle) * rx),
    Math.round(CENTRE[1] + Math.sin(angle) * ry),
  ]
}

const STEP = (Math.PI * 2) / NEAR
const NEAR_NODES: PageNode[] = Array.from({ length: NEAR }, (_, i) => ({
  at: around(i * STEP, [92, 92]),
  from: CENTRE,
}))
const FAR_NODES: PageNode[] = Array.from({ length: FAR }, (_, i) => {
  const angle = (i * Math.PI * 2) / FAR + 0.3
  return { at: around(angle, [156, 166]), from: NEAR_NODES[Math.round(angle / STEP) % NEAR].at }
})
const NODES = [...NEAR_NODES, ...FAR_NODES]

function setup(root: HTMLElement): Draw {
  const links = Array.from(root.querySelectorAll('line'))
  const nodes = parts(root, 'node')
  const [dot] = parts(root, 'dot')
  return u => {
    const q = u * PER_SECOND
    NODES.forEach(({ at }, i) => {
      links[i].style.strokeDashoffset = String(1 - easeOut((q - i) * 0.9))
      const checking = q > NODES.length && Math.floor(u * 4) % NODES.length === i
      place(nodes[i], [at[0], at[1] + Math.sin(u * 1.8 + i) * 3], {
        scale: easeOut((q - i - 0.6) * 1.1) * (checking ? 1.16 : 1),
      })
    })
    const { at, from } = NODES[Math.floor(q) % NODES.length]
    const k = easeInOut(q % 1)
    place(dot, [mix(from[0], at[0], k), mix(from[1], at[1], k)])
  }
}

/** The site opening up link by link. Every third page is an image. */
export function LinksScene(): JSX.Element {
  const root = useFrame(setup)
  return (
    <div ref={root} className="absolute inset-0">
      <svg width={375} height={424} className="absolute inset-0 stroke-[#e58d83] stroke-2">
        {NODES.map(({ at, from }) => (
          <line
            key={at.join()}
            x1={from[0]}
            y1={from[1]}
            x2={at[0]}
            y2={at[1]}
            pathLength={1}
            strokeDasharray={1}
          />
        ))}
      </svg>
      {NODES.map(({ at }, i) => (
        <div
          key={at.join()}
          data-part="node"
          className={cn(
            PIN,
            CARD,
            'grid h-[42px] w-9 content-center gap-[5px] rounded-[9px] px-[7px]',
          )}
        >
          {i % 3 === 2 ? (
            <span className="h-6 rounded-[5px] bg-linear-160 from-[#fbe6e2] from-55% to-[#f0a49b] to-56%" />
          ) : (
            <>
              <span className={cn(LINE, 'h-1')} />
              <span className={cn(LINE, 'h-1', scatter(i) > 0.5 ? 'w-[70%]' : 'w-[85%]')} />
              <span className={cn(LINE, 'h-1')} />
            </>
          )}
        </div>
      ))}
      <span data-part="dot" className={cn(PIN, 'bg-primary-strong size-2.5 rounded-full')} />
    </div>
  )
}
