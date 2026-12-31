'use client'

import { useState } from 'react'

import { useOnboardingWizardStore } from '@/stores/useOnboardingWizardStore'

import { PromptVolume, placeText } from '../prompt-volume'
import { useSuggestedPrompts, type SuggestedPrompts } from '../use-suggested-prompts'

import { AddOrEdit } from './add-or-edit'
import { CtaButton } from './cta-button'
import { FlyRow } from './fly-row'
import { PromptSheet } from './prompt-sheet'
import { StepBody } from './step-body'
import type { StepPageProps } from './step-page-props'
import { WaitingRows } from './waiting-rows'

function PromptRows({ prompts, volumes }: SuggestedPrompts): JSX.Element {
  return (
    <>
      {prompts.filter(Boolean).map((prompt, i) => {
        const row = volumes.byPrompt.get(prompt.trim())
        return (
          <FlyRow key={prompt} index={i} className="flex items-center gap-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="text-foreground text-[15px] leading-snug break-words">{prompt}</p>
              {row?.keyword && (
                <p className="mt-0.5 text-[13px] break-words text-neutral-600">{row.keyword}</p>
              )}
            </div>
            <PromptVolume bare row={row} market={volumes.market} loading={volumes.loading} />
          </FlyRow>
        )
      })}
    </>
  )
}

/** Page 4 on a phone: the prompts, each with its keyword and monthly searches. */
export function MobilePromptsStep({ leaving, onNext }: StepPageProps): JSX.Element {
  const companyName = useOnboardingWizardStore(s => s.companyName)
  const suggested = useSuggestedPrompts()
  const [editing, setEditing] = useState(false)
  const { prompts, volumes, measuring, busy, validCount } = suggested
  const place = volumes.market ? ` ${placeText(volumes.market)}` : ''

  return (
    <StepBody
      title="Prompts to track"
      description={`We'll watch how AI answers these for ${companyName || 'your brand'}.`}
      columns={
        !busy &&
        validCount > 0 && (
          <>
            <span>Prompt and its keyword</span>
            <span className="text-right">Searches/mo{place}</span>
          </>
        )
      }
      footer={
        <>
          <CtaButton
            onClick={() => void onNext()}
            disabled={busy || validCount === 0}
            busy={leaving}
          >
            {validCount > 0 && !busy ? `Continue with ${validCount}` : 'Continue'}
          </CtaButton>
          <AddOrEdit onClick={() => setEditing(true)} disabled={busy || leaving} />
        </>
      }
    >
      {busy ? (
        <WaitingRows>
          {measuring ? 'Checking how many people search for these…' : 'Writing your prompts…'}
        </WaitingRows>
      ) : (
        <PromptRows {...suggested} />
      )}
      {!busy && prompts.length === 0 && (
        <p className="py-4 text-[15px] leading-relaxed text-neutral-600">
          We couldn&apos;t suggest prompts for this site. Add the questions a buyer would ask an AI
          assistant when looking for what you offer.
        </p>
      )}
      <PromptSheet open={editing} suggested={suggested} onClose={() => setEditing(false)} />
    </StepBody>
  )
}
