'use client'

import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'

/** The page colours behind the dashboard; keep in sync with --cat-canvas in globals.css. */
const LIGHT_CANVAS = '#f5f5f6'
const DARK_CANVAS = '#09090b'

interface ThemeContextValue {
  dark: boolean
  toggle: () => void
}

const ThemeContext = createContext<ThemeContextValue>({ dark: false, toggle: () => {} })

export function useCatalystTheme(): ThemeContextValue {
  return useContext(ThemeContext)
}

interface ProviderProps {
  children: ReactNode
}

/**
 * Catalyst-scoped theme: flips CSS surface tokens via a `.dark` wrapper.
 * Starts light on server + first client render (so hydration matches), then
 * syncs the saved preference after mount.
 */
export function CatalystThemeProvider({ children }: ProviderProps): JSX.Element {
  const [dark, setDark] = useState(false)

  useEffect(() => {
    if (localStorage.getItem('catalyst-theme') === 'dark') {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-shot sync of persisted theme
      setDark(true)
    }
  }, [])

  // Two jobs, both about things that live OUTSIDE the wrapper below.
  //
  // 1. Paint <html>/<body> with the themed canvas so the browser's overscroll
  //    rubber-band and the loading screen follow the theme instead of flashing
  //    the default white body.
  // 2. Put `cat-dark` on <html> so the catalyst tokens resolve for React
  //    portals. Side sheets, dialogs and toasts mount on document.body, outside
  //    the `.dark` wrapper, so they were reading the light `:root` values and
  //    rendering a white sheet over a dark app.
  //
  // Both are restored on unmount so the marketing site keeps its own theme.
  useEffect(() => {
    const canvas = dark ? DARK_CANVAS : LIGHT_CANVAS
    const root = document.documentElement
    const prevRoot = root.style.backgroundColor
    const prevBody = document.body.style.backgroundColor
    root.style.backgroundColor = canvas
    document.body.style.backgroundColor = canvas
    root.classList.toggle('cat-dark', dark)
    return () => {
      root.style.backgroundColor = prevRoot
      document.body.style.backgroundColor = prevBody
      root.classList.remove('cat-dark')
    }
  }, [dark])

  const toggle = useCallback((): void => {
    setDark(prev => {
      const next = !prev
      localStorage.setItem('catalyst-theme', next ? 'dark' : 'light')
      return next
    })
  }, [])

  return (
    <ThemeContext.Provider value={{ dark, toggle }}>
      <div className={dark ? 'dark' : undefined}>{children}</div>
    </ThemeContext.Provider>
  )
}
