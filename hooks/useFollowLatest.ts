'use client'

import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'

/** Within this many pixels of the bottom still counts as "reading the latest". */
const NEAR_BOTTOM_PX = 96

interface FollowLatest {
  /** The scrolling element. */
  viewport: RefObject<HTMLDivElement | null>
  /** An empty element after the last message. */
  end: RefObject<HTMLDivElement | null>
  /** False once the reader has scrolled up to read something earlier. */
  following: boolean
  onScroll: () => void
  /** Keeps the bottom in view as content grows, unless the reader scrolled away. */
  keepUp: () => void
  /** Returns to the newest message and resumes following. */
  jumpToLatest: () => void
}

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Follows the newest message in a chat, the way a reader expects: it stays at the
 * bottom while they are there, and leaves them alone once they scroll up.
 *
 * @param latestKey changes whenever a message arrives or finishes
 * @param ownMessage true when the newest message is the reader's own (always shown)
 */
export function useFollowLatest(latestKey: string, ownMessage: boolean): FollowLatest {
  const viewport = useRef<HTMLDivElement>(null)
  const end = useRef<HTMLDivElement>(null)
  const followingRef = useRef(true)
  const mounted = useRef(false)
  const [following, setFollowing] = useState(true)

  const setFollow = useCallback((value: boolean): void => {
    followingRef.current = value
    setFollowing(value)
  }, [])

  // Block bodies on purpose: newer browsers return a Promise from scrollIntoView, and
  // an effect that returns it makes React call the Promise as a cleanup ("destroy is
  // not a function").
  const scrollToEnd = useCallback((smooth: boolean): void => {
    const behavior = smooth && !prefersReducedMotion() ? 'smooth' : 'auto'
    end.current?.scrollIntoView({ block: 'end', behavior })
  }, [])

  const onScroll = useCallback((): void => {
    const box = viewport.current
    if (!box) return
    const gap = box.scrollHeight - box.scrollTop - box.clientHeight
    const near = gap < NEAR_BOTTOM_PX
    if (near !== followingRef.current) setFollow(near)
  }, [setFollow])

  const keepUp = useCallback((): void => {
    if (followingRef.current) scrollToEnd(false)
  }, [scrollToEnd])

  const jumpToLatest = useCallback((): void => {
    setFollow(true)
    scrollToEnd(true)
  }, [setFollow, scrollToEnd])

  useEffect(() => {
    // First paint lands at the bottom at once; later messages glide in.
    if (!mounted.current) {
      mounted.current = true
      scrollToEnd(false)
      return
    }
    if (ownMessage) setFollow(true)
    if (ownMessage || followingRef.current) scrollToEnd(true)
  }, [latestKey, ownMessage, scrollToEnd, setFollow])

  return { viewport, end, following, onScroll, keepUp, jumpToLatest }
}
