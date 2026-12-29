'use client'

import { useEffect, useState } from 'react'

import { ArrowLeft, ArrowRight, Loader2, Plus } from '@/lib/icons'
import { suggestPrompts } from '@/services/onboarding.service'
import { promptsMatchSite, useOnboardingWizardStore } from '@/stores/useOnboardingWizardStore'

import { PromptList } from './prompt-list'
import { placeText } from './prompt-volume'
import { StepHeader } from './step-header'
import { usePromptVolumes } from './use-prompt-volumes'
import { useWizardSteps } from './use-wizard-steps'

const MAX_PROMPTS = 15

/** Step 6: review/edit the prompts we'll track across AI engines. */
export function PromptsStep(): JSX.Element {
  const steps = useWizardSteps()
  const { companyName, siteUrl, orgId, prompts, promptsFor, setPrompts, setStep } =
    useOnboardingWizardStore()
  // Prompts saved for another website (an earlier brand in this tab) are rewritten.
  const fresh = promptsMatchSite({ prompts, promptsFor, siteUrl })
  const [loading, setLoading] = useState(!fresh)
  const volumes = usePromptVolumes(orgId, loading ? [] : prompts)
  // Prompts appear together with their search volume, never before it.
  const measuring = !loading && prompts.length > 0 && !volumes.ready

  useEffect(() => {
    if (fresh) return
    let active = true
    void suggestPrompts({ brandName: companyName, brandUrl: siteUrl, orgId }).then(suggested => {
      if (active) {
        setPrompts(suggested)
        setLoading(false)
      }
    })
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const busy = loading || measuring
  const validCount = prompts.filter(Boolean).length
  const writing = validCount < prompts.length

  return (
    <div className="space-y-4">
      <StepHeader
        title="Prompts to track"
        description={`We'll watch how AI answers these for ${companyName || 'your brand'}.`}
        action={
          <button
            type="button"
            onClick={() => setPrompts([...prompts, ''])}
            disabled={busy || writing || prompts.length >= MAX_PROMPTS}
            className="shadow-input text-foreground flex h-9 shrink-0 items-center gap-1.5 rounded-md border border-neutral-200 bg-white px-3 text-[13px] font-medium transition hover:bg-neutral-50 disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" />
            Add prompt
          </button>
        }
      />

      {busy ? (
        <div className="flex flex-col items-center gap-3 py-12">
          <Loader2 className="h-5 w-5 animate-spin text-neutral-400" />
          <p className="text-xs text-neutral-500" role="status">
            {measuring ? 'Checking how many people search for these…' : 'Generating prompts…'}
          </p>
        </div>
      ) : (
        <>
          {prompts.length === 0 && (
            <p className="rounded-xl border border-neutral-200 bg-white px-4 py-5 text-center text-[13px] text-neutral-500">
              We couldn&apos;t suggest prompts for this site. Add the questions a buyer would ask an
              AI assistant when looking for what you offer.
            </p>
          )}
          {prompts.length > 0 && (
            <PromptList prompts={prompts} volumes={volumes} onChange={setPrompts} />
          )}

          {volumes.market && (
            <p className="text-center text-[11px] text-neutral-500">
              Monthly Google searches for each prompt&apos;s keyword
              {volumes.market === 'Worldwide' ? ', worldwide' : ` ${placeText(volumes.market)}`}
            </p>
          )}
        </>
      )}

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setStep('profile')}
          className="shadow-input text-foreground flex h-10 flex-1 items-center justify-center gap-1.5 rounded-md border border-neutral-200 bg-white text-[13px] font-medium transition hover:bg-neutral-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
        <button
          type="button"
          onClick={() => setStep(steps[steps.indexOf('prompts') + 1])}
          disabled={busy || validCount === 0}
          className="auth-cta-btn flex h-10 flex-[2] items-center justify-center gap-1.5 rounded-md text-[15px] font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          Continue
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
