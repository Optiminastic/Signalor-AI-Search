'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useMemo } from 'react'

import { navQuery, readNav, withFilters, type BacklinkNavState } from './backlink-nav'

export interface BacklinkNav extends BacklinkNavState {
  /** Address of another view (for links). */
  href: (target: Partial<BacklinkNavState>) => string
  /** Go to another view. */
  go: (target: Partial<BacklinkNavState>) => void
  /** Change some of this view's filters (page resets to 1 unless given). */
  setFilters: (patch: Record<string, string | undefined>) => void
}

/** The Backlinks page state, read from and written to the address. */
export function useBacklinkNav(): BacklinkNav {
  const params = useSearchParams()
  const pathname = usePathname()
  const router = useRouter()
  const state = useMemo(() => readNav(new URLSearchParams(params.toString())), [params])

  const href = useCallback(
    (target: Partial<BacklinkNavState>): string =>
      pathname +
      navQuery({
        tab: target.tab ?? state.tab,
        domain: target.domain ?? state.domain,
        filters: target.filters ?? {},
      }),
    [pathname, state],
  )
  const go = useCallback(
    (target: Partial<BacklinkNavState>): void => router.push(href(target), { scroll: false }),
    [router, href],
  )
  const setFilters = useCallback(
    (patch: Record<string, string | undefined>): void =>
      router.replace(pathname + navQuery(withFilters(state, patch)), { scroll: false }),
    [router, pathname, state],
  )
  return { ...state, href, go, setFilters }
}
