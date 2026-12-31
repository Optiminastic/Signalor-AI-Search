'use client'

import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'

import { signOut, useSession } from '@/lib/auth-client'
import { routes } from '@/lib/routes'
import { isWorkEmail } from '@/lib/work-email'
import { persistAccountType } from '@/services/onboarding.service'

import { needsWorkEmail, WORK_EMAIL_REASON } from './account-types'
import { clearPendingAccountType, readPendingAccountType } from './pending-account-type'

/**
 * Persists the stashed Individual/Brand/Agency choice once the authenticated session
 * email is available. This is the single reliable persistence point for every
 * sign-up path — the email-OTP step also persists inline, but a Google OAuth
 * redirect skips that step, so without this a Google agency signup would stay
 * Individual (is_agency=false → single-brand cap). Idempotent on the backend.
 */
export function usePersistPendingAccountType(): void {
  const { data: session } = useSession()
  const email = session?.user?.email
  const queryClient = useQueryClient()

  useEffect(() => {
    if (!email) return
    const pending = readPendingAccountType()
    if (!pending) return
    // Google gives us the address only after sign-in, so a personal one is caught here: end
    // the session and send them back to pick again (the server refuses it as well).
    if (needsWorkEmail(pending.accountType) && !isWorkEmail(email)) {
      clearPendingAccountType()
      void signOut().finally(() => {
        window.location.assign(`${routes.signUp}?reason=${WORK_EMAIL_REASON}`)
      })
      return
    }
    void persistAccountType(email, pending.accountType, {
      agencyName: pending.agencyName,
      role: pending.role,
    }).finally(() => {
      clearPendingAccountType()
      // The steps depend on it: an agency also gets the analytics step.
      void queryClient.invalidateQueries({ queryKey: ['agency', 'role'] })
    })
  }, [email, queryClient])
}
