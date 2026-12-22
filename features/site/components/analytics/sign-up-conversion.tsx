'use client'

import { useEffect } from 'react'

import {
  adsTagReady,
  isFreshSignUp,
  reportSignUpConversion,
  signUpReportedKey,
} from '@/features/site/lib/google-ads'
import { useSession } from '@/lib/auth-client'

const POLL_MS = 250
const GIVE_UP_MS = 15_000

/** Fires `send` once the Ads tag has loaded; gives up quietly if it never does (e.g. blocked). */
function whenAdsReady(send: () => void): () => void {
  const startedAt = Date.now()
  const timer = window.setInterval(() => {
    if (adsTagReady()) {
      window.clearInterval(timer)
      send()
    } else if (Date.now() - startedAt > GIVE_UP_MS) {
      window.clearInterval(timer)
    }
  }, POLL_MS)
  return () => window.clearInterval(timer)
}

/**
 * Reports the Google Ads "Sign-up" conversion when a brand-new account reaches
 * onboarding: email and Google sign-ups both land there. Counted once per user
 * (remembered in localStorage), and never for an older account adding a brand.
 */
export function SignUpConversion(): null {
  const { data } = useSession()
  const user = data?.user
  useEffect(() => {
    if (!user || !isFreshSignUp(user.createdAt, Date.now())) return
    const key = signUpReportedKey(user.id)
    if (window.localStorage.getItem(key)) return
    return whenAdsReady(() => {
      window.localStorage.setItem(key, new Date().toISOString())
      reportSignUpConversion()
    })
  }, [user])
  return null
}
