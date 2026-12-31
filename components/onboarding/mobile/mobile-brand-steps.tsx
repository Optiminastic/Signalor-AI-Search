'use client'

import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

import { ArrowLeft } from '@/lib/icons'
import { cn } from '@/lib/utils'
import { useOnboardingWizardStore, type WizardStep } from '@/stores/useOnboardingWizardStore'

import { parseCompetitorRows } from '../competitor-rows'
import { shortUrl } from '../product-rows'
import { useLaunch } from '../use-launch'
import { useProfileEditor, type ProfileEditor } from '../use-profile-editor'

import { BrandCard, type BrandFacts, type CardCell } from './brand-card'
import { flyInto } from './fly-into'
import { LaunchFooter } from './launch-footer'
import { LaunchReview } from './launch-review'
import { MobileKeywordsStep } from './mobile-keywords-step'
import { MobileProfileStep } from './mobile-profile-step'
import { MobilePromptsStep } from './mobile-prompts-step'
import { PHONE_STEPS, phoneStep } from './phone-steps'
import type { ProfileFieldKey } from './profile-sheet'
import { StepBar } from './step-bar'

const LIT: Partial<Record<WizardStep, CardCell[]>> = {
  profile: ['market', 'competitors'],
  prompts: ['prompts'],
  keywords: ['keywords'],
}

/** What the card can already say about the brand. */
function useBrandFacts({ draft, values }: ProfileEditor): BrandFacts {
  const { prompts, keywords } = useOnboardingWizardStore()
  const ready = draft.status === 'ready'
  return {
    market: ready ? values.markets : '',
    competitors: ready
      ? parseCompetitorRows(values.competitors).filter(row => row.name.trim()).length
      : null,
    prompts: prompts.filter(Boolean).length || null,
    keywords: keywords.length || null,
  }
}

/** Tells the cookie notice to stay away from the bottom, where this page's button is. */
function useBottomAction(): void {
  useEffect(() => {
    const { dataset } = document.documentElement
    dataset.bottomAction = ''
    return () => {
      delete dataset.bottomAction
    }
  }, [])
}

function TopBar({ step, onBack }: { step: WizardStep; onBack: () => void }): JSX.Element {
  return (
    <div className="relative flex items-center gap-2 px-5 pt-3 pb-2">
      <button
        type="button"
        onClick={onBack}
        aria-label="Back"
        className="text-foreground -ml-3 grid size-11 shrink-0 place-items-center"
      >
        <ArrowLeft className="size-5" aria-hidden />
      </button>
      <StepBar step={step} className="flex-1" />
    </div>
  )
}

/**
 * Pages 3 to 6 on a phone. The brand card stays on top and fills up; on the last page it grows
 * over the whole screen as the review.
 */
export function MobileBrandSteps({ step: saved }: { step: WizardStep }): JSX.Element {
  const step = phoneStep(saved)
  const { companyName, siteUrl, setStep } = useOnboardingWizardStore()
  const editor = useProfileEditor()
  const facts = useBrandFacts(editor)
  const launch = useLaunch()
  const root = useRef<HTMLElement>(null)
  useBottomAction()
  const [leaving, setLeaving] = useState(false)
  const [field, setField] = useState<ProfileFieldKey | null>(null)

  const next = async (cell: CardCell): Promise<void> => {
    if (leaving) return
    setLeaving(true)
    await flyInto(root.current, cell)
    setStep(PHONE_STEPS[PHONE_STEPS.indexOf(step) + 1])
    setLeaving(false)
  }

  const site = shortUrl(siteUrl)
  const review = step === 'launch'
  const canEdit = step === 'profile' && editor.draft.status === 'ready'
  return (
    <main
      ref={root}
      className="flex h-dvh flex-col bg-[#fcfcfb] [@media(max-height:480px)]:h-auto [@media(max-height:480px)]:min-h-dvh"
    >
      <header className={cn('relative shrink-0', review ? 'flex min-h-0 flex-1 flex-col' : 'pb-4')}>
        <motion.div
          aria-hidden
          initial={false}
          animate={{ opacity: review ? 0 : 1 }}
          className="absolute inset-0 rounded-b-[26px] bg-[#fbe6e2]"
        />
        <TopBar
          step={step}
          onBack={() => !leaving && setStep(PHONE_STEPS[PHONE_STEPS.indexOf(step) - 1])}
        />
        <div className={cn('relative px-3.5', review && 'flex min-h-0 flex-1 flex-col')}>
          <BrandCard
            name={companyName || site}
            site={site}
            facts={facts}
            lit={LIT[step] ?? []}
            onMarket={canEdit ? () => setField('markets') : undefined}
            review={review ? <LaunchReview launch={launch} /> : undefined}
          />
        </div>
      </header>
      {step === 'profile' && (
        <MobileProfileStep
          editor={editor}
          site={site}
          field={field}
          onField={setField}
          leaving={leaving}
          onNext={() => next('competitors')}
        />
      )}
      {step === 'prompts' && <MobilePromptsStep leaving={leaving} onNext={() => next('prompts')} />}
      {step === 'keywords' && (
        <MobileKeywordsStep leaving={leaving} onNext={() => next('keywords')} />
      )}
      {review && <LaunchFooter launch={launch} />}
    </main>
  )
}
