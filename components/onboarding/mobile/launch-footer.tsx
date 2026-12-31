import { Rocket } from '@/lib/icons'
import { clearWizardProgress } from '@/stores/useOnboardingWizardStore'

import { RecentAnalysisNotice } from '../recent-analysis-notice'
import type { Launch } from '../use-launch'

import { CtaButton } from './cta-button'

/** The launch button, or why the analysis can't start right now. */
export function LaunchFooter({ launch }: { launch: Launch }): JSX.Element {
  return (
    <footer className="px-5 pt-3.5 pb-[max(1.125rem,env(safe-area-inset-bottom))]">
      {launch.error && (
        <p
          role="alert"
          className="bg-destructive/5 text-destructive mb-3 rounded-lg px-3 py-2 text-center text-sm"
        >
          {launch.error}
        </p>
      )}
      {launch.retryAt ? (
        <RecentAnalysisNotice
          site={launch.site}
          retryAt={launch.retryAt}
          onOpenDashboard={clearWizardProgress}
        />
      ) : (
        <CtaButton
          onClick={() => void launch.launch()}
          busy={launch.loading}
          icon={<Rocket className="size-4.5" aria-hidden />}
        >
          {launch.loading ? 'Starting…' : 'Launch analysis'}
        </CtaButton>
      )}
    </footer>
  )
}
