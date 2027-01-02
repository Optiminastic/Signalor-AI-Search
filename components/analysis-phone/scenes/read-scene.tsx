import { cn } from '@/lib/utils'

import { EngineTile, ENGINES } from '../engine-tile'
import { clamp, parts, place } from '../motion-math'
import { CARD, LINE, PIN } from '../scene-props'
import { useFrame, type Draw } from '../use-frame'

/** Lines of an answer as word widths in px. A minus marks a brand name. */
const ANSWER = [
  [44, -36, 40, 90, 60],
  [86, 70, 80],
  [-88, 40, 82, 50],
  [53, 93, -65, 48],
  [76, 48, 92],
  [54, -78, 38, 70],
  [93, 82, 74],
  [77, 38, -62, 70],
  [50, 99, 48],
  [-52, 80, 84],
  [90, 60, 70],
  [40, -74, 90, 38],
]
const LINES_PER_SECOND = 3.4
const LINE_PX = 26

function setup(root: HTMLElement): Draw {
  const [answer] = parts(root, 'answer')
  const words = parts(root, 'line').map(line => Array.from(line.children) as HTMLElement[])
  const engines = parts(root, 'engine')
  return u => {
    const q = (u * LINES_PER_SECOND) % (ANSWER.length + 3)
    const scroll = clamp(q - 5.5, 0, ANSWER.length - 10)
    answer.style.transform = `translateY(${-scroll * LINE_PX}px)`
    words.forEach((line, row) => {
      const at = q - row
      line.forEach((word, k) => {
        const brand = ANSWER[row][k] < 0
        const found = brand && at > 0.3
        word.style.backgroundColor = found ? '#e04a3d' : at > 0 && at < 1 ? '#f3b9b1' : ''
        word.style.transform = brand
          ? `scaleY(${1 + 0.5 * Math.sin(clamp(at * 1.4) * Math.PI)})`
          : ''
      })
    })
    engines.forEach((engine, i) => {
      const now = Math.floor(u * 0.95) % engines.length === i
      place(engine, [50 + i * 54, 66], { scale: now ? 1.12 : 0.9, opacity: now ? 1 : 0.6 })
    })
  }
}

/** An answer read line by line; the brand names in it light up. */
export function ReadScene(): JSX.Element {
  const root = useFrame(setup)
  return (
    <div ref={root} className="absolute inset-0">
      <div
        className={cn(
          CARD,
          'absolute top-24 left-7 h-[290px] w-[319px] overflow-hidden rounded-[22px] p-5',
        )}
      >
        <div data-part="answer">
          {ANSWER.map((line, row) => (
            <div key={row} data-part="line" className="mb-3.5 flex gap-[7px]">
              {line.map((width, k) => (
                <span key={k} className={cn(LINE, 'h-3')} style={{ width: Math.abs(width) }} />
              ))}
            </div>
          ))}
        </div>
      </div>
      {ENGINES.map(engine => (
        <EngineTile
          key={engine}
          engine={engine}
          part="engine"
          className={cn(PIN, 'size-11 rounded-xl')}
        />
      ))}
    </div>
  )
}
