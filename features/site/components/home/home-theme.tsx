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
function usePageCanvas(dark: boolean, canvas: string): void {
  useEffect(() => {
    if (!dark) return
    const root = document.documentElement
    const previous = [root.style.backgroundColor, document.body.style.backgroundColor]
    root.style.backgroundColor = canvas
    document.body.style.backgroundColor = canvas
    return () => {
      root.style.backgroundColor = previous[0] ?? ''
      document.body.style.backgroundColor = previous[1] ?? ''
    }
  }, [dark, canvas])
}

interface HomeThemeScopeProps {
  /** A class that carries the page's own dark tokens. */
  className?: string
  /** The page's dark background, painted behind it for overscroll. */
  darkCanvas?: string
  children: ReactNode
}

/**
 * The home page's own light/dark theme. It lives on this wrapper (not <html>),
 * so shared components and the dashboard keep their themes. Starts light on the
 * server and first render (hydration matches), then follows the saved choice,
 * or the system setting when nothing is saved.
 */
export function HomeThemeScope({
  className,
  darkCanvas = DARK_CANVAS,
  children,
}: HomeThemeScopeProps): JSX.Element {
  const [dark, setDark] = useState(false)
  useEffect(() => {
    const saved = savedPreference()
    const system = window.matchMedia('(prefers-color-scheme: dark)').matches
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-shot sync of the persisted theme
    setDark(saved ?? system)
  }, [])
  usePageCanvas(dark, darkCanvas)
  const toggle = useCallback(() => {
    setDark(current => {
      save(!current)
      return !current
    })
  }, [])
  const value = useMemo(() => ({ dark, toggle }), [dark, toggle])
  return (
    <HomeThemeContext.Provider value={value}>
      <div
        className={cn(
          'home-scope min-h-screen overflow-x-clip font-sans',
          className,
          dark && 'dark',
        )}
      >
        {children}
      </div>
    </HomeThemeContext.Provider>
  )
}
