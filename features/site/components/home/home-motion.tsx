'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

interface HomeMotionValue {
  paused: boolean
  toggle: () => void
}

const HomeMotionContext = createContext<HomeMotionValue>({ paused: true, toggle: () => {} })

export function useHomeMotion(): HomeMotionValue {
  return useContext(HomeMotionContext)
}

interface HomeMotionScopeProps {
  children: ReactNode
}

/**
 * One play/pause state for every looping video on the home page, so a single
 * button stops them all (moving content over 5 seconds needs a way to pause it).
 * Starts paused, then plays unless the visitor has asked for reduced motion.
 */
export function HomeMotionScope({ children }: HomeMotionScopeProps): JSX.Element {
  const [paused, setPaused] = useState(true)
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-shot sync with the motion setting
    setPaused(reduce)
  }, [])
  const toggle = useCallback(() => setPaused(current => !current), [])
  const value = useMemo(() => ({ paused, toggle }), [paused, toggle])
  return <HomeMotionContext.Provider value={value}>{children}</HomeMotionContext.Provider>
}
