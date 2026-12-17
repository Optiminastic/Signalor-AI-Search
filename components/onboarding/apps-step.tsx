'use client'

import { OnboardingAppRow } from '@/components/onboarding/onboarding-app-row'
import { useActiveProject } from '@/hooks/useActiveProject'
import { useMoreApps } from '@/hooks/useMoreApps'
import { ArrowLeft, Loader2 } from '@/lib/icons'
import { useOnboardingWizardStore } from '@/stores/useOnboardingWizardStore'

/** How often the list refetches, so a connect finished in the other tab shows up. */
const POLL_MS = 4000

/** Connect more apps (Composio), optional. Sign-in opens in a new tab so the wizard keeps its place. */
export function AppsStep(): JSX.Element {
  const orgId = useOnboardingWizardStore(s => s.orgId)
  const setStep = useOnboardingWizardStore(s => s.setStep)
  const { projects, orgsResolved } = useActiveProject()
  // The wizard's own org, not the dashboard's "active" one: the brand was only just created.
  const orgSlug = projects.find(p => p.id === orgId)?.slug ?? ''
  const apps = useMoreApps(orgSlug, { newTab: true, pollMs: POLL_MS })

  const loading = !orgsResolved || apps.isLoading
  const anyConnected = apps.apps.some(a => a.connected)

  return (
    <div className="space-y-3">
      <div className="shadow-input rounded-xl border border-black/8 bg-white p-5">
        <p className="mb-1 text-[13px] font-medium">Apps your agent can read from</p>
        <p className="mb-3 text-xs leading-relaxed font-light text-neutral-400">
          Connect a tool and the agent can read from it when you ask in chat. It never changes
          anything there. Sign-in is handled by Composio; SignalorAI never stores your password.
        </p>

        {loading ? (
          <Loader2 className="mx-auto my-4 h-4 w-4 animate-spin text-neutral-400" />
        ) : !apps.available || apps.apps.length === 0 ? (
          <p className="py-3 text-xs font-light text-neutral-400">
            App connections aren&apos;t available for this brand yet. You can connect apps later
            from Integrations.
          </p>
        ) : (
          <div className="divide-y divide-neutral-100">
            {apps.apps.map(app => (
              <OnboardingAppRow
                key={app.slug}
                app={app}
                busy={apps.busyApp === app.slug}
                onConnect={() => apps.connect(app.slug)}
              />
            ))}
          </div>
        )}

        {apps.error && (
          <p role="alert" className="mt-3 text-xs text-red-600">
            {apps.error}
          </p>
        )}
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setStep('analytics')}
          className="shadow-input text-foreground flex h-10 flex-1 items-center justify-center gap-1.5 rounded-md border border-neutral-200 bg-white text-[13px] font-medium transition hover:bg-neutral-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
        <button
          type="button"
          onClick={() => setStep('launch')}
          className="shadow-input hover:text-foreground flex h-10 flex-1 items-center justify-center rounded-md border border-neutral-200 bg-white text-[13px] font-medium text-neutral-500 transition"
        >
          {anyConnected ? 'Continue' : 'Skip for now'}
        </button>
      </div>
    </div>
  )
}
