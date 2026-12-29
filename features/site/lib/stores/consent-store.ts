import { create } from 'zustand'

/**
 * Cookie consent store.
 *
 * Source of truth for which non-essential trackers (Amplitude, Clarity, GA)
 * are allowed to fire. Persists the user's choice to localStorage so the
 * banner only shows on first visit + lets users open Preferences from the
 * footer to change their mind later.
 *
 * `decidedAt === null` means the banner is still pending, no analytics
 * tracker should run until the user has either Accepted or Rejected.
 */

/** Where the choice is saved; the consent-mode bootstrap reads it before React loads. */
export const CONSENT_STORAGE_KEY = 'signalor-consent-v1'
const STORAGE_KEY = CONSENT_STORAGE_KEY

/**
 * The same choice, kept in a cookie for every signalor.ai site. localStorage belongs to
 * one site, so a visitor who accepted on a landing page (get, try or use .signalor.ai)
 * used to be asked again, and treated as "not decided", on the main site they signed up
 * on. It holds only the choice itself and is needed to honour it, so it is not a tracker.
 */
export const CONSENT_COOKIE = 'signalor_consent'
const SHARED_DOMAIN = 'signalor.ai'
const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 180

/** `.signalor.ai` on any signalor.ai site; empty elsewhere (localhost, previews): this host only. */
export function consentCookieDomain(hostname: string): string {
  const host = hostname.toLowerCase()
  return host === SHARED_DOMAIN || host.endsWith(`.${SHARED_DOMAIN}`) ? `.${SHARED_DOMAIN}` : ''
}

/** The saved choice in a `document.cookie` string, as JSON text, or null. */
export function consentFromCookies(cookies: string): string | null {
  const match = cookies.match(new RegExp(`(?:^|; )${CONSENT_COOKIE}=([^;]*)`))
  if (!match?.[1]) return null
  try {
    return decodeURIComponent(match[1])
  } catch {
    return null
  }
}

function cookieAttributes(maxAge: number): string {
  const domain = consentCookieDomain(window.location.hostname)
  const scope = domain ? `; domain=${domain}` : ''
  const secure = window.location.protocol === 'https:' ? '; secure' : ''
  return `; path=/; max-age=${String(maxAge)}; samesite=lax${scope}${secure}`
}

function writeCookie(state: ConsentState | null): void {
  try {
    const value = state
      ? encodeURIComponent(
          JSON.stringify({
            analytics: state.analytics,
            marketing: state.marketing,
            decidedAt: state.decidedAt,
          }),
        )
      : ''
    document.cookie = `${CONSENT_COOKIE}=${value}${cookieAttributes(state ? COOKIE_MAX_AGE_SECONDS : 0)}`
  } catch {
    /* cookies disabled, no-op */
  }
}

export interface ConsentState {
  necessary: true // always true, can't be toggled
  analytics: boolean // Amplitude, Clarity, Google Analytics
  marketing: boolean // ad pixels, retargeting (none today, future-proofing)
  decidedAt: string | null // ISO timestamp of the user's choice
}

interface ConsentStore extends ConsentState {
  /** True once the store has read localStorage (avoid flicker on first render). */
  hydrated: boolean

  /** Run on the client at app start to load persisted choice. */
  hydrate: () => void

  /** Accept everything. */
  acceptAll: () => void

  /** Reject everything optional (keeps `necessary: true`). */
  rejectAll: () => void

  /** Wipe the saved choice, the banner will reappear on next render. */
  reset: () => void
}

const defaultState: ConsentState = {
  necessary: true,
  analytics: false,
  marketing: false,
  decidedAt: null,
}

function readFromStorage(): ConsentState | null {
  if (typeof window === 'undefined') return null
  try {
    // This site's own copy first, then the one shared across signalor.ai sites.
    const raw = window.localStorage.getItem(STORAGE_KEY) ?? consentFromCookies(document.cookie)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<ConsentState>
    return {
      necessary: true,
      analytics: !!parsed.analytics,
      marketing: !!parsed.marketing,
      decidedAt: typeof parsed.decidedAt === 'string' ? parsed.decidedAt : null,
    }
  } catch {
    return null
  }
}

function writeToStorage(state: ConsentState) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    /* quota exceeded or storage disabled, no-op */
  }
  writeCookie(state)
}

export const useConsentStore = create<ConsentStore>(set => ({
  ...defaultState,
  hydrated: false,

  hydrate: () => {
    const stored = readFromStorage()
    if (stored) {
      set({ ...stored, hydrated: true })
    } else {
      set({ hydrated: true })
    }
  },

  acceptAll: () => {
    const next: ConsentState = {
      necessary: true,
      analytics: true,
      marketing: true,
      decidedAt: new Date().toISOString(),
    }
    writeToStorage(next)
    set(next)
  },

  rejectAll: () => {
    const next: ConsentState = {
      necessary: true,
      analytics: false,
      marketing: false,
      decidedAt: new Date().toISOString(),
    }
    writeToStorage(next)
    set(next)
  },

  reset: () => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(STORAGE_KEY)
      } catch {
        /* no-op */
      }
      writeCookie(null)
    }
    set({ ...defaultState })
  },
}))

/** True when the user has explicitly Accepted or Rejected (banner can hide). */
export function hasDecidedConsent(state: ConsentState): boolean {
  return state.decidedAt !== null
}
