'use client'

import { useRef, useState } from 'react'

import { useKeepPlaying } from '../hooks/useKeepPlaying'

import { GetMuteButton } from './GetMuteButton'

const VIDEO_SRC = '/get/signalor-agent.mp4'
const POSTER_SRC = '/get/signalor-agent-poster.jpg'
const VIDEO_LABEL =
  'Signalor Agent intro video: ask anything about your brand and get a 30-day plan to improve your AI visibility from one question'

/**
 * The Signalor Agent intro, looping in the hero. It starts muted because browsers
 * block autoplay with sound, and the visitor can turn sound on. It always plays
 * (see `useKeepPlaying`), including for visitors with the reduced-motion setting on,
 * by the owner's choice. Positions itself inside a `relative` parent.
 */
export function GetHeroVideo(): JSX.Element {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [muted, setMuted] = useState(true)

  useKeepPlaying(videoRef)

  function toggleMuted(): void {
    const video = videoRef.current
    if (video) video.muted = !video.muted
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
        onVolumeChange={event => setMuted(event.currentTarget.muted)}
      />
      <GetMuteButton muted={muted} onToggle={toggleMuted} />
    </>
  )
}
