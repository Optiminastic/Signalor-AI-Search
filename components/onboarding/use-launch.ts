'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { storePendingAnalysisAfterPayment } from '@/features/site/lib/internal-nav'
import { authClient, useSession } from '@/lib/auth-client'
import { routes } from '@/lib/routes'
import { launchAnalysis, saveKeywords } from '@/services/onboarding.service'
import { clearWizardProgress, useOnboardingWizardStore } from '@/stores/useOnboardingWizardStore'
import { useProjectStore } from '@/stores/useProjectStore'

import { useFreeDays } from './use-free-days'
import { useSiteStack } from './use-site-stack'

export interface SummaryRow {
  k: string
  v: string
  warn?: boolean
}

export interface Launch {
  summary: SummaryRow[]
  /** The site as people read it: no scheme, no closing slash. */
  site: string
  loading: boolean
  error: string
  /** Set when the brand was analysed in the last 24 hours. */
  retryAt: string
  launch: () => Promise<void>
}

/** "Self-Serve, 3 months free" for the free days the first analysis unlocks. */
function freeMonthsText(days: number): string {
  return `Self-Serve, ${Math.round(days / 30)} months free`
}

/** The signed-in email. The session may still be loading when the button is pressed. */
async function resolveEmail(loaded: string | undefined): Promise<string> {
  if (loaded) return loaded
  const { data } = await authClient.getSession()
  return data?.user?.email ?? ''
}

/** The last step: what will be analysed, and starting it. */
export function useLaunch(): Launch {
  const router = useRouter()
  const { data: session } = useSession()
  const { companyName, siteUrl, orgId, prompts, keywords, analyticsConnected } =
    useOnboardingWizardStore()
  const setActiveOrgId = useProjectStore(s => s.setActiveOrgId)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [retryAt, setRetryAt] = useState('')

  const { stack, checking } = useSiteStack(siteUrl)
  const freeDays = useFreeDays(session?.user?.email ?? '')

  const summary: SummaryRow[] = [
    { k: 'Brand', v: companyName || '—' },
    { k: 'Platform', v: stack || (checking ? 'Checking…' : 'Not detected') },
    // The app is connected later, on the Integrations page.
    { k: 'App installed', v: 'Not yet', warn: true },
    { k: 'Analytics', v: analyticsConnected ? 'Connected' : 'Skipped' },
    { k: 'Prompts', v: `${prompts.filter(Boolean).length} tracked` },
    { k: 'Keywords', v: `${keywords.length} tracked` },
    ...(freeDays > 0 ? [{ k: 'Plan', v: freeMonthsText(freeDays) }] : []),
  ]

  const goToPlans = (email: string): void => {
    // Stash everything /payments/success needs to auto-start THIS brand's
    // analysis the moment payment confirms - the user goes checkout ->
    // success -> /loading without ever re-entering the wizard. The
    // returnTo below is only the fallback for a cancelled/failed payment.
    if (orgId && email) {
      storePendingAnalysisAfterPayment({
        url: siteUrl,
        run_type: 'single_page',
        email,
        brand_name: companyName,
        org_id: orgId,
        prompts: prompts.filter(Boolean),
      })
    }
    const params = new URLSearchParams({ returnTo: routes.onboarding })
    router.push(`${routes.pricing}?${params.toString()}`)
  }

  const launch = async (): Promise<void> => {
    setLoading(true)
    setError('')
    try {
      const email = await resolveEmail(session?.user?.email)
      // Saved before the payment check: the keywords belong to the brand, not to the analysis.
      if (orgId) await saveKeywords(orgId, keywords)
      // Everyone runs the analysis, paid or not: an account without a plan sees part of the
      // results blurred or locked and is asked to pay from there (the server decides what each
      // plan sees). Only a real refusal from the backend sends them to the plans page.
      const result = await launchAnalysis({
        url: siteUrl,
        email,
        orgId: orgId ?? undefined,
        brandName: companyName,
        prompts: prompts.filter(Boolean),
      })
      // The plan check could not tell, and the backend says there is no plan.
      if (result.needsPlan) {
        goToPlans(email)
        return
      }
      if (result.retryAt) {
        if (orgId) setActiveOrgId(orgId)
        setRetryAt(result.retryAt)
        return
      }
      if (!result.ok) {
        setError(result.error ?? 'Failed to launch. Please try again.')
        return
      }
      // Make the brand just created the dashboard's active project, so when the
      // analysis finishes the dashboard opens THIS brand (which owns the fresh
      // run) rather than a stale/default one — otherwise the guard can bounce a
      // multi-brand user back to onboarding.
      if (orgId) setActiveOrgId(orgId)
      clearWizardProgress()
      // Hand off to the analysing screen, which polls the run and lands on the
      // dashboard when the first analysis completes.
      router.push(routes.loading)
    } catch {
      setError('Failed to launch. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const site = siteUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')

  return { summary, site, loading, error, retryAt, launch }
}
