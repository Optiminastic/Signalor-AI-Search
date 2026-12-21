import { useEffect } from 'react'
import type { RefObject } from 'react'

const WAKE_EVENTS = ['pointerdown', 'keydown', 'scroll', 'touchstart'] as const

/**
 * Keeps a muted looping video playing no matter what stops it.
 *
 * React renders `muted` as a property after hydration, and browsers only allow
 * autoplay for videos that are muted from the start, so mute it explicitly first.
 * Then restart it whenever it pauses, when the tab becomes visible again, and on the
 * first user gesture, which covers browsers that blocked the initial autoplay.
 */
export function useKeepPlaying(videoRef: RefObject<HTMLVideoElement | null>): void {
  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const play = (): void => {
      if (video.paused && !document.hidden) void video.play().catch(() => undefined)
    }
    const onVisible = (): void => {
      if (!document.hidden) play()
    }

    video.muted = true
    play()
    video.addEventListener('pause', play)
    video.addEventListener('stalled', play)
    document.addEventListener('visibilitychange', onVisible)
    WAKE_EVENTS.forEach(name => window.addEventListener(name, play, { passive: true }))

    return () => {
      video.removeEventListener('pause', play)
      video.removeEventListener('stalled', play)
      document.removeEventListener('visibilitychange', onVisible)
      WAKE_EVENTS.forEach(name => window.removeEventListener(name, play))
    }
  }, [videoRef])
}
