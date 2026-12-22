'use client'

import { useEffect } from 'react'

import {
  isFreshSignUp,
  reportSignUpConversion,
  signUpReportedKey,
  whenAdsReady,
} from '@/features/site/lib/google-ads'
import { useSession } from '@/lib/auth-client'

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
