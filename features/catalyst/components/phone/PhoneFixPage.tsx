'use client'

import { useState } from 'react'

import { DataState } from '@/features/catalyst/components/DataState'
import { PhoneFixCard } from '@/features/catalyst/components/phone/PhoneFixCard'
import { PhoneFixViews } from '@/features/catalyst/components/phone/PhoneFixViews'
import { PhoneListSkeleton } from '@/features/catalyst/components/phone/PhoneListSkeleton'
import { PhonePanel } from '@/features/catalyst/components/phone/PhonePanel'
import { PhoneSites } from '@/features/catalyst/components/phone/PhoneSites'
import { PhoneSubPage } from '@/features/catalyst/components/phone/PhoneSubPage'
import { PhoneUnlock } from '@/features/catalyst/components/phone/PhoneUnlock'
import { fixViews, type FixViewKey } from '@/features/catalyst/fix-views'
import { fixGroup, thingsToFix, type FixGroupText } from '@/features/catalyst/phone-fixes'
import { useActiveProject } from '@/hooks/useActiveProject'
import { useFixes } from '@/hooks/useFixes'
import type { FixGroup } from '@/lib/api/fixes'

/** One kind of fix at a time, then the plan for what is missing. The Excel file is on the Fix tab. */
function Cards({ group, slug }: { group: FixGroup; slug: string | undefined }): JSX.Element {
  const [picked, setPicked] = useState<FixViewKey | null>(null)
  const views = fixViews(group)
  // The worst kind first; also when the picked one has nothing left after a new check.
  const current = (views.find(view => view.key === picked) ?? views[0])?.key
  return (
    <>
      <PhoneFixViews views={views} current={current} onPick={setPicked} />
      {current === 'sites' && <PhoneSites slug={slug} />}
      {group.items
        .filter(fix => fix.severity === current)
        .map(fix => (
          <PhoneFixCard key={fix.id} fix={fix} />
        ))}
      {current !== 'sites' && group.items.some(fix => fix.locked) && (
        <div className="flex flex-col items-center gap-3 px-3.5 pt-3 pb-6 text-center">
          <p className="text-[16px] font-semibold">Let signalor.ai fix them for you</p>
          <PhoneUnlock label="all fixes" />
        </div>
      )}
    </>
  )
}

/** One group of fixes, opened from the Fix tab. */
export function PhoneFixPage({ text }: { text: FixGroupText }): JSX.Element {
  const { slug } = useActiveProject()
  const { data, isLoading, isError } = useFixes(slug)
  const group = fixGroup(data, text.key)
  return (
    <PhoneSubPage title={text.title} tab="fix" note={group && thingsToFix(group.count)}>
      {group && group.count > 0 ? (
        <Cards group={group} slug={slug} />
      ) : (
        <PhonePanel>
          <DataState
            isLoading={isLoading || !slug}
            skeleton={<PhoneListSkeleton />}
            isError={isError}
            isEmpty
            emptyTitle={data?.ready === false ? 'Still preparing your fixes' : 'Nothing to fix'}
            emptyHint={data?.ready === false ? 'They appear here in a few minutes.' : text.empty}
          >
            {null}
          </DataState>
        </PhonePanel>
      )}
    </PhoneSubPage>
  )
}
