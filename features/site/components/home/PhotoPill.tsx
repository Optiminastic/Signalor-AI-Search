import Image from 'next/image'

import { HOME_MEDIA, PILL_CROPS, type PillCrop } from '@/features/site/components/home/home-media'
import { LoopVideo } from '@/features/site/components/home/LoopVideo'

/** What sits behind the word: a window of the text clip, or a still photo (so no clip plays twice). */
export type PillBackground = { kind: 'clip'; crop: PillCrop } | { kind: 'photo'; src: string }

interface PhotoPillProps {
  children: string
  background: PillBackground
}

/** Scrims that keep white text at least 4.5:1 over the brightest 5% of each background. */
const SCRIM = { clip: 'bg-black/45', photo: 'bg-black/55' } as const

function PillBackdrop({ background }: { background: PillBackground }): JSX.Element {
  if (background.kind === 'clip')
    return <LoopVideo media={HOME_MEDIA.text} className={PILL_CROPS[background.crop]} />
  return <Image src={background.src} alt="" fill sizes="360px" className="object-cover" />
}

/**
 * A highlighted headline word on a small window of a clip or photo, slightly
 * tilted like a sticker. The word stays real text (selectable, read by screen
 * readers and search); a scrim keeps the white text readable.
 */
export function PhotoPill({ children, background }: PhotoPillProps): JSX.Element {
  return (
    <span className="relative mx-1 inline-block -rotate-1 overflow-hidden rounded-lg bg-neutral-900 px-2.5 pb-1 align-baseline shadow-sm ring-1 shadow-black/10 ring-black/10 dark:ring-white/15">
      <PillBackdrop background={background} />
      <span aria-hidden className={`absolute inset-0 ${SCRIM[background.kind]}`} />
      <span className="relative text-white [text-shadow:0_1px_3px_rgb(0_0_0/0.5)]">{children}</span>
    </span>
  )
}
