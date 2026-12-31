'use client'

import { useState } from 'react'

import { useOnboardingWizardStore } from '@/stores/useOnboardingWizardStore'

import { AddKeyword } from '../add-keyword'
import { KeywordList } from '../keyword-list'
import { PromptVolume, placeText } from '../prompt-volume'
import { usePromptVolumes } from '../use-prompt-volumes'
import { useSuggestedKeywords } from '../use-suggested-keywords'

import { AddOrEdit } from './add-or-edit'
import { BottomSheet } from './bottom-sheet'
import { CtaButton } from './cta-button'
import { FlyRow } from './fly-row'
import { StepBody } from './step-body'
import type { StepPageProps } from './step-page-props'
import { WaitingRows } from './waiting-rows'

function nextLabel(count: number, loading: boolean): string {
  if (loading) return 'Continue'
  if (count === 0) return 'Skip'
  return count === 1 ? 'Track 1 keyword' : `Track ${count} keywords`
}

/** Page 5 on a phone: the Google keywords. Optional: the brand can launch with none. */
export function MobileKeywordsStep({ leaving, onNext }: StepPageProps): JSX.Element {
  const { orgId, keywords, setKeywords } = useOnboardingWizardStore()
  const loading = useSuggestedKeywords()
  const volumes = usePromptVolumes(orgId, loading ? [] : keywords)
  const [editing, setEditing] = useState(false)
  const place = volumes.market ? ` ${placeText(volumes.market)}` : ''

  return (
    <StepBody
      title="Keywords to track"
      description="The Google searches buyers use to find what you offer."
      columns={
        !loading &&
        keywords.length > 0 && (
          <>
            <span>Keyword</span>
            <span className="text-right">Searches/mo{place}</span>
          </>
        )
      }
      footer={
        <>
          <CtaButton onClick={() => void onNext()} disabled={loading} busy={leaving}>
            {nextLabel(keywords.length, loading)}
          </CtaButton>
          <AddOrEdit onClick={() => setEditing(true)} disabled={loading || leaving} />
        </>
      }
    >
      {loading && <WaitingRows>Finding keywords for your brand…</WaitingRows>}
      {!loading && keywords.length === 0 && (
        <p className="py-4 text-[15px] leading-relaxed text-neutral-600">
          We couldn&apos;t suggest keywords for this site. Add the words a buyer would type into
          Google to find what you offer.
        </p>
      )}
      {!loading &&
        keywords.map((keyword, i) => (
          <FlyRow key={keyword} index={i} className="flex min-h-[46px] items-center gap-3 py-2.5">
            <span className="w-5 shrink-0 text-[13px] text-neutral-500 tabular-nums">{i + 1}</span>
            <span className="text-foreground min-w-0 flex-1 text-[15px] break-words">
              {keyword}
            </span>
            <PromptVolume
              bare
              row={volumes.byPrompt.get(keyword)}
              market={volumes.market}
              loading={volumes.loading}
            />
          </FlyRow>
        ))}
      <BottomSheet
        open={editing}
        title="Keywords"
        description="Words a buyer would type into Google."
        onClose={() => setEditing(false)}
      >
        <div className="space-y-3">
          <AddKeyword keywords={keywords} onAdd={keyword => setKeywords([...keywords, keyword])} />
          {keywords.length > 0 && (
            <KeywordList
              keywords={keywords}
              volumes={volumes}
              onRemove={keyword => setKeywords(keywords.filter(k => k !== keyword))}
            />
          )}
        </div>
      </BottomSheet>
    </StepBody>
  )
}
