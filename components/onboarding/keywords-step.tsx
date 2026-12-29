'use client'

import { useEffect, useState } from 'react'

import { ArrowLeft, ArrowRight, Loader2, Plus } from '@/lib/icons'
import { suggestKeywords } from '@/services/onboarding.service'
import { keywordsMatchSite, useOnboardingWizardStore } from '@/stores/useOnboardingWizardStore'

import { ONBOARDING_INPUT_CLASS } from './input-class'
import { KeywordList } from './keyword-list'
import { placeText } from './prompt-volume'
import { StepHeader } from './step-header'
import { usePromptVolumes } from './use-prompt-volumes'
import { useWizardSteps } from './use-wizard-steps'

/** Room is left under the tracker's 25 for the keywords the agent picks itself. */
const MAX_KEYWORDS = 15

const SECONDARY_BUTTON =
  'shadow-input text-foreground flex h-10 flex-1 items-center justify-center gap-1.5 rounded-md border border-neutral-200 bg-white text-sm font-medium transition hover:bg-neutral-50'

/** One keyword as it is stored: lower case, single spaces. */
function normalize(text: string): string {
  return text.toLowerCase().split(/\s+/).filter(Boolean).join(' ')
}

/** Suggests keywords once per website, and keeps the owner's edits after that. */
function useSuggestedKeywords(): boolean {
  const { companyName, siteUrl, orgId, keywords, keywordsFor, setKeywords } =
    useOnboardingWizardStore()
  const fresh = keywordsMatchSite({ keywords, keywordsFor, siteUrl })
  const [loading, setLoading] = useState(!fresh)

  useEffect(() => {
    if (fresh) return
    let active = true
    void suggestKeywords({ brandName: companyName, brandUrl: siteUrl, orgId }).then(suggested => {
      if (!active) return
      setKeywords(suggested)
      setLoading(false)
    })
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return loading
}

interface AddKeywordProps {
  keywords: string[]
  onAdd: (keyword: string) => void
}

function AddKeyword({ keywords, onAdd }: AddKeywordProps): JSX.Element {
  const [text, setText] = useState('')
  const keyword = normalize(text)
  const full = keywords.length >= MAX_KEYWORDS
  const canAdd = keyword !== '' && !full && !keywords.includes(keyword)

  const add = (): void => {
    if (!canAdd) return
    onAdd(keyword)
    setText('')
  }

  return (
    <form
      className="flex gap-2"
      onSubmit={event => {
        event.preventDefault()
        add()
      }}
    >
      <input
        value={text}
        onChange={event => setText(event.target.value)}
        disabled={full}
        maxLength={120}
        placeholder={
          full ? `Up to ${MAX_KEYWORDS} keywords` : 'Add a keyword, e.g. crm for startups'
        }
        aria-label="Add a keyword"
        className={ONBOARDING_INPUT_CLASS}
      />
      <button
        type="submit"
        disabled={!canAdd}
        className="shadow-input text-foreground flex h-[38px] shrink-0 items-center gap-1.5 rounded-md border border-neutral-200 bg-white px-3 text-sm font-medium transition hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Plus className="h-3.5 w-3.5" />
        Add
      </button>
    </form>
  )
}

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
