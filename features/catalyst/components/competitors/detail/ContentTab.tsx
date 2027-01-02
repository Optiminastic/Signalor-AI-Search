import { kindRows } from '@/features/catalyst/competitor-analysis'
import { CitationBars } from '@/features/catalyst/components/competitors/detail/CitationBars'
import { DetailCard } from '@/features/catalyst/components/competitors/detail/DetailCard'
import { KindDonut } from '@/features/catalyst/components/competitors/detail/KindDonut'
import { RivalPagesTable } from '@/features/catalyst/components/competitors/detail/RivalPagesTable'
import type { CompareTabBody } from '@/features/catalyst/components/competitors/detail/tab-props'

function Pages({ data, onRead }: CompareTabBody): JSX.Element {
  const { name, domain } = data.rival
  if (data.pages.length === 0) {
    return (
      <DetailCard title={`${name} pages AI cites`} note={`Links to ${domain} in these responses`}>
        <p className="text-[12.5px] text-[var(--cat-ink-2)]">
          None. When AI names {name}, it isn&rsquo;t reading their website.
        </p>
      </DetailCard>
    )
  }
  return (
    <>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3 @4xl:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]">
        <DetailCard
          title="Citations by page type"
          note={`Links to ${domain} in the latest responses`}
        >
          <KindDonut rows={kindRows(data.pages)} />
        </DetailCard>
        <DetailCard
          title="Is it growing?"
          note={`Links to ${domain} after each day with new responses`}
        >
          <CitationBars data={data} />
        </DetailCard>
      </div>
      <RivalPagesTable data={data} onRead={onRead} />
    </>
  )
}

/** Which of the competitor's pages AI uses, and whether that is growing. */
export function ContentTab({ data, onRead }: CompareTabBody): JSX.Element {
  return (
    <>
      <Pages data={data} onRead={onRead} />
    </>
  )
}
