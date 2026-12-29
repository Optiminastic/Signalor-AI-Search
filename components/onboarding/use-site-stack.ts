'use client'

import { useEffect, useState } from 'react'

import { domainFromInput } from '@/components/onboarding/site-favicon'
import { fetchSiteStack, type SiteStackFacts } from '@/lib/api/onboarding-profile'

export interface SiteStack extends SiteStackFacts {
  checking: boolean
}

const NOTHING: SiteStack = { stack: '', found: false, checking: false }
/** Wait for a pause in typing, so we don't read a site per keystroke. */
const PAUSE_MS = 700

/** Looks up what the typed website is built with. A failed or unsure check shows nothing. */
export function useSiteStack(url: string): SiteStack {
  const domain = domainFromInput(url)
  const [state, setState] = useState<SiteStack>(NOTHING)

  useEffect(() => {
    setState(NOTHING)
    if (!domain) return
    let active = true
    const timer = setTimeout(() => {
      setState({ ...NOTHING, checking: true })
      fetchSiteStack(domain)
        .then(facts => active && setState({ ...facts, checking: false }))
        .catch(() => active && setState(NOTHING))
    }, PAUSE_MS)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [domain])

  return state
}
