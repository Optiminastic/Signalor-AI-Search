'use client'

import { useEffect, useRef, useState } from 'react'

import { GetPlaybackButton } from './GetPlaybackButton'

const VIDEO_SRC = '/get/explainer.mp4'
const POSTER_SRC = '/get/explainer-poster.jpg'
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'
const VIDEO_LABEL =
  'Animated explainer: customers now ask AI, signalor.ai tracks your brand across AI engines, audits your site, opens fixes for you and shows your visibility climb'

/**
 * The signalor.ai explainer, looping and muted in the banner.
 * Visitors who prefer reduced motion get the poster frame instead, and everyone
 * gets a pause control because the video runs longer than five seconds.
 */
export function GetHeroVideo(): JSX.Element {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const video = videoRef.current
    if (video && window.matchMedia(REDUCED_MOTION_QUERY).matches) video.pause()
  }, [])

  function togglePlayback(): void {
    const video = videoRef.current
    if (!video) return
    if (video.paused) void video.play()
    else video.pause()
  }

  return (
    <>
      <video
        ref={videoRef}
        className="absolute inset-0 size-full object-cover"
        src={VIDEO_SRC}
        poster={POSTER_SRC}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-label={VIDEO_LABEL}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <GetPlaybackButton playing={playing} onToggle={togglePlayback} />
    </>
  )
}
