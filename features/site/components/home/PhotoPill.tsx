import { HOME_MEDIA, PILL_CROPS, type PillCrop } from '@/features/site/components/home/home-media'
import { LoopVideo } from '@/features/site/components/home/LoopVideo'

interface PhotoPillProps {
  children: string
  /** Which part of the background clip shows behind this word. */
  crop: PillCrop
}

/**
 * A highlighted headline word on a small window of the background clip,
 * slightly tilted like a sticker. The word stays real text (selectable, read
 * by screen readers and search); a light scrim keeps the white text readable.
 */
export function PhotoPill({ children, crop }: PhotoPillProps): JSX.Element {
  return (
    <span className="relative mx-1 inline-block -rotate-1 overflow-hidden rounded-lg bg-neutral-900 px-2.5 pb-1 align-baseline shadow-sm ring-1 shadow-black/10 ring-black/10 dark:ring-white/15">
      <LoopVideo media={HOME_MEDIA.text} className={PILL_CROPS[crop]} />
      <span aria-hidden className="absolute inset-0 bg-black/25" />
      <span className="relative text-white [text-shadow:0_1px_3px_rgb(0_0_0/0.5)]">{children}</span>
    </span>
  )
}
