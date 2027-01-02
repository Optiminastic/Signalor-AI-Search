'use client'

import { ArrowLeft, ArrowRight, Loader2 } from '@/lib/icons'
import { useOnboardingWizardStore } from '@/stores/useOnboardingWizardStore'

import { AddKeyword } from './add-keyword'
import { KeywordList } from './keyword-list'
import { placeText } from './prompt-volume'
import { usePromptVolumes } from './use-prompt-volumes'
import { useSuggestedKeywords } from './use-suggested-keywords'
import { useWizardSteps } from './use-wizard-steps'

const SECONDARY_BUTTON =
  'shadow-input text-foreground flex h-10 flex-1 items-center justify-center gap-1.5 rounded-md border border-neutral-200 bg-white text-sm font-medium transition hover:bg-neutral-50'

/** Step: the Google keywords to track. Optional: the brand can launch with none. */
export function KeywordsStep(): JSX.Element {
  const steps = useWizardSteps()
  const { orgId, keywords, setKeywords, setStep } = useOnboardingWizardStore()
  const loading = useSuggestedKeywords()
  const volumes = usePromptVolumes(orgId, loading ? [] : keywords)

  return (
    <div className="space-y-4">
      {loading ? (
        <div className="flex flex-col items-center gap-3 py-12">
          <Loader2 className="h-5 w-5 animate-spin text-neutral-400" />
          <p className="text-xs text-neutral-500" role="status">
            Finding keywords for your brand…
          </p>
        </div>
      ) : (
        <>
          {keywords.length === 0 && (
            <p className="rounded-xl border border-neutral-200 bg-white px-4 py-5 text-center text-[13px] text-neutral-500">
              We couldn&apos;t suggest keywords for this site. Add the words a buyer would type into
              Google to find what you offer.
            </p>
          )}
          {keywords.length > 0 && (
            <KeywordList
              keywords={keywords}
              volumes={volumes}
              onRemove={keyword => setKeywords(keywords.filter(k => k !== keyword))}
            />
          )}
          <AddKeyword keywords={keywords} onAdd={keyword => setKeywords([...keywords, keyword])} />
          {volumes.market && keywords.length > 0 && (
            <p className="text-center text-[11px] text-neutral-500">
              Monthly Google searches
              {volumes.market === 'Worldwide' ? ', worldwide' : ` ${placeText(volumes.market)}`}
            </p>
          )}
        </>
      )}

      <div className="flex gap-2">
        <button type="button" onClick={() => setStep('prompts')} className={SECONDARY_BUTTON}>
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
        <button
          type="button"
          onClick={() => setStep(steps[steps.indexOf('keywords') + 1])}
          disabled={loading}
          className="auth-cta-btn flex h-10 flex-[2] items-center justify-center gap-1.5 rounded-md text-[15px] font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {keywords.length === 0 ? 'Skip' : 'Continue'}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
