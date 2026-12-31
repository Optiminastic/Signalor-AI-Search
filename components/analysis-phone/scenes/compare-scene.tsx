import { BrandLogo } from '@/components/onboarding/brand-logo'
import { cn } from '@/lib/utils'

import { easeOut, parts, place } from '../motion-math'
import { CARD, PIN, type SceneProps } from '../scene-props'
import { useFrame, type Draw } from '../use-frame'

function setup(root: HTMLElement): Draw {
  const rows = parts(root, 'row')
  const bars = parts(root, 'bar')
  return u =>
    rows.forEach((row, i) => {
      const shown = easeOut(u * 2.4 - i * 0.25)
      place(row, [187, 86 + i * 80], { scale: 0.95 + 0.05 * shown, opacity: shown })
      // Swings the whole time: it says "measuring", never a result.
      const length = 0.45 + 0.27 * (1 + Math.sin(u * 3.1 + i * 1.9)) * shown
      bars[i].style.transform = `scaleX(${length})`
    })
}

/** The brand and its competitors side by side while they are being compared. */
export function CompareScene({ setup: brand }: SceneProps): JSX.Element {
  const root = useFrame(setup)
  return (
    <div ref={root} className="absolute inset-0">
      {[null, ...(brand?.competitors ?? [])].map(rival => (
        <div
          key={rival?.name ?? ''}
          data-part="row"
          className={cn(PIN, CARD, 'flex h-[66px] w-[319px] items-center rounded-[18px] px-3.5')}
        >
          {/* The first row is left open for the brand's own logo. */}
          <span className="w-16 shrink-0">
            {rival && <BrandLogo site={rival.domain} name={rival.name} />}
          </span>
          <span
            data-part="bar"
            className="block h-[9px] w-[210px] origin-left rounded-full bg-[#f0a49b]"
          />
        </div>
      ))}
    </div>
  )
}
