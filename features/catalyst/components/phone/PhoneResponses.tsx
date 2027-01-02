'use client'

import { DataState } from '@/features/catalyst/components/DataState'
import { EngineLogo } from '@/features/catalyst/components/EngineLogo'
import { PhoneListSkeleton } from '@/features/catalyst/components/phone/PhoneListSkeleton'
import { PhonePanel } from '@/features/catalyst/components/phone/PhonePanel'
import { PhoneRows } from '@/features/catalyst/components/phone/PhoneRows'
import { PhoneSubPage } from '@/features/catalyst/components/phone/PhoneSubPage'
import { DEFAULT_RANGE_DAYS } from '@/features/catalyst/overview-range'
import { phoneKpiNote } from '@/features/catalyst/phone-kpis'
import { openRows, promptAnswers, type PromptAnswers } from '@/features/catalyst/phone-lists'
import { useActiveProject } from '@/hooks/useActiveProject'
import { useOverviewKpis } from '@/hooks/useOverviewKpis'
import { usePrompts } from '@/hooks/usePrompts'
import { Lock } from '@/lib/icons'
import { cn } from '@/lib/utils'

function Row({ row }: { row: PromptAnswers }): JSX.Element {
  return (
    <>
      <p className="text-[16px] leading-snug font-medium break-words">{row.prompt}</p>
      <div className="mt-2.5 flex items-center justify-between gap-3">
        <ul className="flex gap-2">
          {row.engines.map(e => (
            <li
              key={e.key}
              className={cn(
                !e.named && 'opacity-30 grayscale',
                // Its logo is black, which would disappear on a dark card.
                e.key === 'chatgpt' && 'dark:invert',
              )}
            >
              <EngineLogo name={e.label} size={22} />
              <span className="sr-only">{e.named ? ' named you' : ' did not name you'}</span>
            </li>
          ))}
          {row.hidden > 0 && (
            <li className="grid size-[22px] place-items-center text-[var(--cat-ink-3)]">
              <Lock size={15} aria-hidden />
              <span className="sr-only">{row.hidden} more with a plan</span>
            </li>
          )}
        </ul>
        <p className="shrink-0 text-[14px] text-[var(--cat-ink-3)]">
          {row.engines.length > 0
            ? `Named by ${row.named} of ${row.engines.length}`
            : 'Waiting for answers'}
        </p>
      </div>
    </>
  )
}

/** Every tracked prompt, with which AIs name the brand. Grey means it was not named. */
export function PhoneResponses(): JSX.Element {
  const { slug } = useActiveProject()
  const { data, isLoading, isError } = usePrompts(slug)
  const { shown, hidden } = openRows(data?.prompts ?? [], p => p.prompt)
  const visibility = useOverviewKpis(DEFAULT_RANGE_DAYS).kpis.find(k => k.key === 'visibility')
  return (
    <PhoneSubPage
      title="Responses"
      note={visibility?.state === 'ready' ? phoneKpiNote(visibility) : undefined}
    >
      <PhonePanel>
        <DataState
          isLoading={isLoading || !slug}
          skeleton={<PhoneListSkeleton />}
          isError={isError}
          isEmpty={data?.prompts.length === 0}
          emptyTitle="No responses yet"
          emptyHint="They appear once the AI engines have answered your prompts."
        >
          <PhoneRows rows={shown} hidden={hidden} label="Responses">
            {prompt => <Row row={promptAnswers(prompt)} />}
          </PhoneRows>
        </DataState>
      </PhonePanel>
    </PhoneSubPage>
  )
}
