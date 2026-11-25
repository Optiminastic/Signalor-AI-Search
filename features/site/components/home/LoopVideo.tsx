'use client'

import { useEffect, useRef } from 'react'

import { HOME_MEDIA } from '@/features/site/components/home/home-media'
import { useHomeMotion } from '@/features/site/components/home/home-motion'
import { cn } from '@/lib/utils'

interface LoopVideoProps {
  /** Sizing, cropping (object-position) and effects for this placement. */
  className?: string
}

/**
 * The decorative looping clip. Muted is set on the element itself before play():
 * browsers only autoplay muted video, and React doesn't render `muted` into the
 * server HTML. Playback follows the shared pause button and the motion setting.
 */
export function LoopVideo({ className }: LoopVideoProps): JSX.Element {
  const ref = useRef<HTMLVideoElement>(null)
  const { paused } = useHomeMotion()
  useEffect(() => {
    const video = ref.current
    if (!video) return
    video.muted = true
    if (paused) {
      video.pause()
      return
    }
    video.play().catch(() => {
      // autoplay refused (data saver, low power): the poster frame stays visible
    })
  }, [paused])
  return (
    <video
      ref={ref}
      src={HOME_MEDIA.video}
      poster={HOME_MEDIA.poster}
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden
      tabIndex={-1}
      className={cn('pointer-events-none absolute inset-0 size-full object-cover', className)}
    />
  )
}
