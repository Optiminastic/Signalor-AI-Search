import { headers } from 'next/headers'

import { auth } from '@/lib/auth'
import {
  loadAccountOverview,
  SAMPLE_ACCOUNT,
  type AccountOverview,
} from '@/services/account.service'

/**
 * The signed-in account's overview for a Settings page (server-side).
 * Signed out, or the session lookup failed: the sample, flagged unavailable so no
 * section presents it as the user's own data.
 */
export async function loadSettingsAccount(): Promise<AccountOverview> {
  const session = await auth.api.getSession({ headers: await headers() }).catch(() => null)
  const email = session?.user?.email
  if (!email) {
    const none = { plan: true, usage: true, projects: true, invoices: true }
    return { ...SAMPLE_ACCOUNT, unavailable: none }
  }
  return loadAccountOverview(email, session?.user?.name).catch(() => ({
    ...SAMPLE_ACCOUNT,
    user: { ...SAMPLE_ACCOUNT.user, email },
    unavailable: { plan: true, usage: true, projects: true, invoices: true },
  }))
}
