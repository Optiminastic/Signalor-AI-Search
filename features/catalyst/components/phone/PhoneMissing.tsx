'use client'

import { DataState } from '@/features/catalyst/components/DataState'
import { PhoneCard } from '@/features/catalyst/components/phone/PhoneCard'
import { PhoneListSkeleton } from '@/features/catalyst/components/phone/PhoneListSkeleton'
import { missingFrom, openRows } from '@/features/catalyst/phone-lists'
import { useBrandPath } from '@/hooks/useBrandPath'
import { usePrompts } from '@/hooks/usePrompts'

const SHOWN = 3

/** The questions where every AI answered without naming the brand; nothing when there are none. */
export function PhoneMissing({ slug }: { slug: string | undefined }): JSX.Element | null {
  const href = useBrandPath()('visibility?tab=prompts')
  const { data, isLoading } = usePrompts(slug)
  const missing = missingFrom(openRows(data?.prompts ?? [], p => p.prompt).shown)
  if (!isLoading && missing.length === 0) return null
  return (
    <PhoneCard
      title="Where you are missing"
      note="No AI named you in these"
      href={href}
      linkLabel="View all responses"
    >
      <DataState isLoading={isLoading} skeleton={<PhoneListSkeleton />}>
        <ul className="-my-2">
          {missing.slice(0, SHOWN).map(p => (
            <li
              key={p.id}
              className="border-b border-[var(--cat-border)] py-3.5 text-[15.5px] leading-snug font-medium break-words last:border-0"
            >
              {p.prompt}
            </li>
          ))}
        </ul>
      </DataState>
    </PhoneCard>
  )
}
