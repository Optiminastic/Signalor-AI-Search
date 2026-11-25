import Image from 'next/image'

import { cn } from '@/lib/utils'

interface PhotoPillProps {
  children: string
  /** Photo behind the word; null shows the fallback fill. */
  photo: string | null
  /** Fill used until a photo is set. */
  fallback: 'ink' | 'brand'
}

const FALLBACK = {
  // Stays dark in both themes, so the white word is always readable.
  ink: 'bg-neutral-900 dark:bg-neutral-800 dark:ring-white/15',
  brand: 'bg-primary-strong',
}

/**
 * A highlighted headline word on a small photo, slightly tilted, like a sticker.
 * The text stays real text (selectable, read by screen readers and search).
 */
export function PhotoPill({ children, photo, fallback }: PhotoPillProps): JSX.Element {
  return (
    <span
      className={cn(
        'relative mx-1 inline-block -rotate-1 overflow-hidden rounded-lg px-2.5 pb-1 align-baseline shadow-sm ring-1 shadow-black/10 ring-black/10',
        !photo && FALLBACK[fallback],
      )}
    >
      {photo && (
        <Image
          src={photo}
          alt=""
          fill
          sizes="320px"
          className="object-cover"
          aria-hidden
          priority
        />
      )}
      <span className="relative text-white [text-shadow:0_1px_2px_rgb(0_0_0/0.35)] dark:text-white">
        {children}
      </span>
    </span>
  )
}
