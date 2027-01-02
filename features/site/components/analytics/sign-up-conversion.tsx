'use client'

import { useEffect } from 'react'

import {
  isFreshSignUp,
  reportSignUpConversion,
  signUpReportedKey,
  whenAdsReady,
} from '@/features/site/lib/google-ads'
import { trackRedditSignUp } from '@/features/site/lib/reddit-pixel'
import { trackXSignUp } from '@/features/site/lib/x-pixel'
import { useSession } from '@/lib/auth-client'

/**
 * Reports the "Sign-up" conversion (to Google Ads, Reddit Ads and X Ads) when a brand-new account reaches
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
      trackRedditSignUp(user.id)
      trackXSignUp(user.id)
    })
  }, [user])
  return null
}
