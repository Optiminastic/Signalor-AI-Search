import { cn } from '@/lib/utils'

import { EngineTile, ENGINES } from '../engine-tile'
import { clamp, cycle, easeOut, parts } from '../motion-math'
import { CARD, type SceneProps } from '../scene-props'
import { useFrame, type Draw } from '../use-frame'

/** Enough rows to fill the picture; they are used again and again. */
const ROWS = 4
const ROW_PX = 128
const ROWS_PER_SECOND = 0.95

function setup(root: HTMLElement): Draw {
  const rows = parts(root, 'row')
  const dots = rows.map(row => parts(row, 'dot'))
  return u => {
    const q = 0.6 + u * ROWS_PER_SECOND
    rows.forEach((row, i) => {
      const age = q < i ? q - i : cycle((q - i) / ROWS) * ROWS
      const shown = easeOut(age * 2.4)
      const y = 272 - Math.max(0, age - 0.35) * ROW_PX
      row.style.transform = `translateY(${y + (1 - shown) * 40}px)`
      row.style.opacity = String(shown * clamp((y - 46) / 46))
      dots[i].forEach((dot, j) => {
        dot.style.transform = `translateY(${-Math.max(0, Math.sin(u * 7 - j * 0.8)) * 5}px)`
      })
    })
  }
}

/** The brand's questions going out like a chat, one AI tool after the other. */
export function ChatScene({ setup: brand }: SceneProps): JSX.Element {
  const root = useFrame(setup)
  const prompts = brand?.prompts ?? []
  return (
    <div ref={root} className="absolute inset-0">
      {ENGINES.slice(0, ROWS).map((engine, i) => (
        <div key={engine} data-part="row" className="absolute inset-x-5 top-0">
          <p className="bg-primary-strong ml-auto w-fit max-w-[255px] rounded-[19px] rounded-br-md px-[15px] py-3 text-[15px] leading-[1.35] text-white">
            <span className="line-clamp-2">{prompts[i % prompts.length]}</span>
          </p>
          <div className="mt-2 flex items-center gap-2.5">
            <EngineTile engine={engine} className="size-[38px] rounded-[11px]" />
            <span className={cn(CARD, 'flex gap-[5px] rounded-2xl rounded-bl-md px-[15px] py-3.5')}>
              {[0, 1, 2].map(dot => (
                <span key={dot} data-part="dot" className="size-[7px] rounded-full bg-[#9b9793]" />
              ))}
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}
