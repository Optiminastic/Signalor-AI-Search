import { useState } from 'react'

import { Pager } from '@/features/catalyst/components/backlinks/Pager'
import { BrandMentionRow } from '@/features/catalyst/components/crawlers/BrandMentionRow'
import { Segmented } from '@/features/catalyst/components/overview/Segmented'
import { ALL_PLACES, missingLine, placeOptions } from '@/features/catalyst/geo-pillars'
import type { BrandMentions } from '@/lib/api/geo-pillars'

const PAGE_SIZE = 10
const NOTE = 'text-[12.5px] text-[var(--cat-ink-3)]'

/** Pages on other websites that mention the brand, by place, and the places without one. */
export function BrandMentionsList({ mentions }: { mentions: BrandMentions | null }): JSX.Element {
  const [place, setPlace] = useState(ALL_PLACES)
  const [page, setPage] = useState(1)
  if (!mentions) return <p className={NOTE}>Looked up at your next analysis.</p>

  const rows = mentions.pages.filter(m => place === ALL_PLACES || m.place === place)
  const from = (page - 1) * PAGE_SIZE
  const missing = missingLine(mentions)
  const choose = (next: string): void => {
    setPlace(next)
    setPage(1)
  }
  return (
    <div className="flex flex-col gap-2">
      {rows.length === 0 ? (
        <p className={NOTE}>We found no pages on other websites that mention your brand.</p>
      ) : (
        <>
          <div className="min-w-0">
            <Segmented
              options={placeOptions(mentions).map(o => ({ ...o, label: o.value }))}
              value={place}
              onChange={choose}
              label="Where"
            />
          </div>
          <ul className="flex flex-col divide-y divide-[var(--cat-border)]">
            {rows.slice(from, from + PAGE_SIZE).map(m => (
              <BrandMentionRow key={`${m.url} ${m.title}`} mention={m} />
            ))}
          </ul>
          <Pager page={page} pageSize={PAGE_SIZE} total={rows.length} onPage={setPage} />
        </>
      )}
      {missing && <p className={NOTE}>{missing}</p>}
    </div>
  )
}
