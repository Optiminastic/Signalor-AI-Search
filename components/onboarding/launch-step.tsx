'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { MAIN_PILLARS } from '@/features/catalyst/pillar-groups'
import { storePendingAnalysisAfterPayment } from '@/features/site/lib/internal-nav'
import { authClient, useSession } from '@/lib/auth-client'
import { ArrowLeft, Loader2, Rocket } from '@/lib/icons'
import { routes } from '@/lib/routes'
import { launchAnalysis, saveKeywords, subscriptionGate } from '@/services/onboarding.service'
import type { AccountType } from '@/stores/useOnboardingStore'
import { clearWizardProgress, useOnboardingWizardStore } from '@/stores/useOnboardingWizardStore'
import { useProjectStore } from '@/stores/useProjectStore'

import { RecentAnalysisNotice } from './recent-analysis-notice'
import { useFreeDays } from './use-free-days'
import { useSiteStack } from './use-site-stack'
import { useWizardSteps } from './use-wizard-steps'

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

/** Last step: review summary and launch the first analysis. */
export function LaunchStep(): JSX.Element {
  const router = useRouter()
  const { data: session } = useSession()
  const { companyName, siteUrl, orgId, prompts, keywords, analyticsConnected, setStep } =
    useOnboardingWizardStore()
  const steps = useWizardSteps()
  const setActiveOrgId = useProjectStore(s => s.setActiveOrgId)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [retryAt, setRetryAt] = useState('')

  const { stack, checking } = useSiteStack(siteUrl)
  const freeDays = useFreeDays(session?.user?.email ?? '')

  const summary: Array<{ k: string; v: string; warn?: boolean }> = [
    { k: 'Brand', v: companyName || '—' },
    { k: 'Platform', v: stack || (checking ? 'Checking…' : 'Not detected') },
    // The app is connected later, on the Integrations page.
    { k: 'App installed', v: 'Not yet', warn: true },
    { k: 'Analytics', v: analyticsConnected ? 'Connected' : 'Skipped' },
    { k: 'Prompts', v: `${prompts.filter(Boolean).length} tracked` },
    { k: 'Keywords', v: `${keywords.length} tracked` },
    ...(freeDays > 0 ? [{ k: 'Plan', v: freeMonthsText(freeDays) }] : []),
  ]

  const goToPlans = (email: string, audience?: AccountType): void => {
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
    // Without an audience the page opens on the account's own type.
    if (audience) params.set('audience', audience)
    router.push(`${routes.pricing}?${params.toString()}`)
  }

  const handleLaunch = async (): Promise<void> => {
    setLoading(true)
    setError('')
    try {
      const email = await resolveEmail(session?.user?.email)
      // Saved before the payment check: the keywords belong to the brand, not to the analysis.
      if (orgId) await saveKeywords(orgId, keywords)
      // Non-subscribers pick a plan first; subscribers (and internal emails)
      // go straight into the analysis. Pricing opens on the audience matching
      // the account type chosen at sign-up (brand vs agency).
      const gate = await subscriptionGate(email)
      if (!gate.active) {
        goToPlans(email, gate.accountType)
        return
      }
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
  if (retryAt) {
    return (
      <RecentAnalysisNotice
        site={site || companyName}
        retryAt={retryAt}
        onOpenDashboard={clearWizardProgress}
      />
    )
  }

  return (
    <div className="space-y-3">
      {siteUrl && (
        <p className="text-center text-xs font-light text-neutral-400">
          Site{' '}
          <span className="text-foreground font-medium">
            {siteUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')}
          </span>
        </p>
      )}

      <div className="shadow-input overflow-hidden rounded-xl border border-neutral-200 bg-white">
        {summary.map((r, i) => (
          <div
            key={r.k}
            className={`flex items-center justify-between px-4 py-3 ${i > 0 ? 'border-t border-neutral-200' : ''}`}
          >
            <span className="text-xs text-neutral-500">{r.k}</span>
            <span
              className={`text-xs font-medium ${r.warn ? 'text-[#b45309]' : 'text-foreground'}`}
            >
              {r.v}
            </span>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        {MAIN_PILLARS.map(({ key, label }) => (
          <span
            key={key}
            className="rounded-md border border-black/8 bg-white px-3 py-1.5 text-[11px] font-medium tracking-tight text-neutral-500"
          >
            {label}
          </span>
        ))}
      </div>

      {error && (
        <p className="border-destructive/20 bg-destructive/5 text-destructive rounded-md border px-3 py-2 text-center text-xs font-medium">
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={handleLaunch}
        disabled={loading}
        className="auth-cta-btn flex h-10 w-full items-center justify-center gap-1.5 rounded-md text-[15px] font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Analyzing…
          </>
        ) : (
          <>
            <Rocket className="h-4 w-4" />
            Launch analysis
          </>
        )}
      </button>

      <button
        type="button"
        onClick={() => setStep(steps[steps.indexOf('launch') - 1])}
        disabled={loading}
        className="hover:text-foreground flex h-9 w-full items-center justify-center gap-1.5 text-[13px] text-neutral-500 transition disabled:opacity-60"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back
      </button>
    </div>
  )
}
