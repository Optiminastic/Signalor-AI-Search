'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

const STORAGE_KEY = 'signalor-home-theme'
const DARK_CANVAS = '#09090b'

interface HomeThemeValue {
  dark: boolean
  toggle: () => void
}

const HomeThemeContext = createContext<HomeThemeValue>({ dark: false, toggle: () => {} })

export function useHomeTheme(): HomeThemeValue {
  return useContext(HomeThemeContext)
}

function savedPreference(): boolean | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved === null ? null : saved === 'dark'
  } catch {
    return null // storage blocked (private mode): fall back to the system setting
  }
}

function save(dark: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEY, dark ? 'dark' : 'light')
  } catch {
    // storage blocked: the choice simply isn't remembered
  }
}

/** Paint <html>/<body> while dark, so overscroll doesn't flash white. Restored on unmount. */
function usePageCanvas(dark: boolean): void {
  useEffect(() => {
    if (!dark) return
    const root = document.documentElement
    const previous = [root.style.backgroundColor, document.body.style.backgroundColor]
    root.style.backgroundColor = DARK_CANVAS
    document.body.style.backgroundColor = DARK_CANVAS
    return () => {
      root.style.backgroundColor = previous[0] ?? ''
      document.body.style.backgroundColor = previous[1] ?? ''
    }
  }, [dark])
}

interface HomeThemeScopeProps {
  children: ReactNode
}

/**
 * The home page's own light/dark theme. It lives on this wrapper (not <html>),
 * so shared components and the dashboard keep their themes. Starts light on the
 * server and first render (hydration matches), then follows the saved choice,
 * or the system setting when nothing is saved.
 */
export function HomeThemeScope({ children }: HomeThemeScopeProps): JSX.Element {
  const [dark, setDark] = useState(false)
  useEffect(() => {
    const saved = savedPreference()
    const system = window.matchMedia('(prefers-color-scheme: dark)').matches
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-shot sync of the persisted theme
    setDark(saved ?? system)
  }, [])
  usePageCanvas(dark)
  const toggle = useCallback(() => {
    setDark(current => {
      save(!current)
      return !current
    })
  }, [])
  const value = useMemo(() => ({ dark, toggle }), [dark, toggle])
  return (
    <HomeThemeContext.Provider value={value}>
      <div className={cn('home-scope min-h-screen overflow-x-clip font-sans', dark && 'dark')}>
        {children}
      </div>
    </HomeThemeContext.Provider>
  )
}
