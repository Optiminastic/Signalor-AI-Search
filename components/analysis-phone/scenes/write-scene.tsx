import { cn } from '@/lib/utils'

import { clamp, easeOut, parts, place } from '../motion-math'
import { CARD, PIN, type SceneProps } from '../scene-props'
import { useFrame, type Draw } from '../use-frame'

const EVERY_SECONDS = 0.85
const TYPING_SECONDS = 0.75

/** Uncovers the question letter by letter; the hidden rest keeps the box from changing size. */
function setup(root: HTMLElement): Draw {
  const cards = parts(root, 'card')
  const typed = parts(root, 'typed')
  const rest = parts(root, 'rest')
  const texts = typed.map((el, i) => (el.textContent ?? '') + (rest[i].textContent ?? ''))
  return u =>
    cards.forEach((card, i) => {
      const at = u - i * EVERY_SECONDS
      const letters = Math.floor(clamp(at / TYPING_SECONDS) * texts[i].length)
      if (typed[i].textContent?.length !== letters) {
        typed[i].textContent = texts[i].slice(0, letters)
        rest[i].textContent = texts[i].slice(letters)
      }
      place(card, [187, 130 + i * 80], {
        scale: 0.94 + 0.06 * easeOut(at * 3),
        opacity: clamp(at * 5),
      })
    })
}

/** The brand's own questions being typed. */
export function WriteScene({ setup: brand }: SceneProps): JSX.Element {
  const root = useFrame(setup)
  return (
    <div ref={root} className="absolute inset-0">
      {brand?.prompts.map(prompt => (
        <div
          key={prompt}
          data-part="card"
          className={cn(
            PIN,
            CARD,
            'w-[295px] rounded-[18px] px-[17px] py-[15px] text-[15px] leading-[1.35] font-medium',
          )}
        >
          <p className="line-clamp-2">
            <span data-part="typed" />
            <span data-part="rest" className="opacity-0">
              {prompt}
            </span>
          </p>
        </div>
      ))}
    </div>
  )
}
