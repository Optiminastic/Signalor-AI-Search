'use client'

import { useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'

import type { LoopMedia } from '@/features/site/components/home/home-media'
import { useHomeMotion } from '@/features/site/components/home/home-motion'
import { cn } from '@/lib/utils'

interface LoopVideoProps {
  /** Which clip to play (see HOME_MEDIA). */
  media: LoopMedia
  /** Sizing, cropping (object-position) and effects for this placement. */
  className?: string
}

/** How far outside the screen a clip starts loading, so it is playing by the time it scrolls in. */
const NEAR_SCREEN = '200px'

/** Whether the element is on (or near) the screen. */
function useNearScreen(ref: RefObject<HTMLElement | null>): boolean {
  const [near, setNear] = useState(false)
  useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new IntersectionObserver(
      ([entry]) => setNear(entry?.isIntersecting ?? false),
      {
        rootMargin: NEAR_SCREEN,
      },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref])
  return near
}

/**
 * The decorative looping clip. Nothing downloads until it is near the screen
 * (`preload="none"`, the poster shows meanwhile), and it pauses once scrolled
 * away. Muted is set on the element itself before play(): browsers only
 * autoplay muted video, and React doesn't render `muted` into the server HTML.
 * Playback also follows the shared pause button and the motion setting.
 */
export function LoopVideo({ media, className }: LoopVideoProps): JSX.Element {
  const ref = useRef<HTMLVideoElement>(null)
  const { paused } = useHomeMotion()
  const near = useNearScreen(ref)
  useEffect(() => {
    const video = ref.current
    if (!video) return
    video.muted = true
    if (paused || !near) {
      video.pause()
      return
    }
    video.play().catch(() => {
      // autoplay refused (data saver, low power): the poster frame stays visible
    })
  }, [paused, near])
  return (
    <video
      ref={ref}
      src={media.video}
      poster={media.poster}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden
      tabIndex={-1}
      className={cn('pointer-events-none absolute inset-0 size-full object-cover', className)}
    />
  )
}
