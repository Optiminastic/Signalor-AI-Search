import Image from 'next/image'

import type { Shot } from '@/features/site/components/campaign/try-content'

interface ShotFrameProps {
  /** Decorative photo behind the screenshot. */
  photo: string
  shot: Shot['src']
  shotAlt: Shot['alt']
  /** Load eagerly, for the picture at the top of the page. */
  priority?: boolean
}

const SIZES = '(min-width: 1024px) 540px, 100vw'

/** A product screenshot floating on a photo, cropped off by the frame's edge. */
export function ShotFrame({ photo, shot, shotAlt, priority }: ShotFrameProps): JSX.Element {
  return (
    <div className="ring-border relative isolate aspect-[16/11] w-full overflow-hidden rounded-2xl ring-1">
      <Image src={photo} alt="" fill sizes={SIZES} priority={priority} className="object-cover" />
      <div className="bg-card absolute inset-x-[5%] top-[13%] -bottom-[6%] overflow-hidden rounded-xl shadow-md ring-1 shadow-black/10 ring-black/10">
        <Image
          src={shot}
          alt={shotAlt}
          fill
          sizes={SIZES}
          priority={priority}
          className="object-cover object-left-top"
        />
      </div>
    </div>
  )
}
