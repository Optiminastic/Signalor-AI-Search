import { useState } from 'react'

import { Pager } from '@/features/catalyst/components/backlinks/Pager'
import { CitedGapRow } from '@/features/catalyst/components/crawlers/CitedGapRow'
import { Segmented } from '@/features/catalyst/components/overview/Segmented'
import { gapGroups, gapSummary, type GapGroup } from '@/features/catalyst/geo-pillars'
import { typeOf } from '@/features/catalyst/overview-citation-changes'
import { useDomainTypes } from '@/hooks/useDomainTypes'
import type { CitedPages } from '@/lib/api/geo-pillars'

const PAGE_SIZE = 10
const NOTE = 'text-[12.5px] text-[var(--cat-ink-3)]'

interface CitedGapsListProps {
  slug: string | undefined
  cited: CitedPages | null
}

/** Pages AI engines use for the brand's prompts that don't mention it: where to get listed. */
export function CitedGapsList({ slug, cited }: CitedGapsListProps): JSX.Element {
  const types = useDomainTypes(slug)
  const [group, setGroup] = useState<GapGroup>('open')
  const [page, setPage] = useState(1)
  if (!cited) return <p className={NOTE}>Checked at your next analysis.</p>
  if (cited.total === 0) {
    return <p className={NOTE}>AI engines haven’t used any outside pages for your prompts yet.</p>
  }
  const groups = gapGroups(cited.pages, types)
  const rows = groups[group]
  const from = (page - 1) * PAGE_SIZE
  const choose = (next: GapGroup): void => {
    setGroup(next)
    setPage(1)
  }
  return (
    <div className="flex flex-col gap-2">
      <p className={NOTE}>{gapSummary(cited)}</p>
      <div className="min-w-0">
        <Segmented
          options={[
            { value: 'open', label: 'Pages you could get on', count: groups.open.length },
            { value: 'brands', label: 'Other companies’ sites', count: groups.brands.length },
          ]}
          value={group}
          onChange={choose}
          label="Whose pages"
        />
      </div>
      {rows.length === 0 && <p className={NOTE}>No pages here.</p>}
      <ul className="flex flex-col divide-y divide-[var(--cat-border)]">
        {rows.slice(from, from + PAGE_SIZE).map(p => (
          <CitedGapRow key={p.url} page={p} type={typeOf(types, p.site)} />
        ))}
      </ul>
      <Pager page={page} pageSize={PAGE_SIZE} total={rows.length} onPage={setPage} />
    </div>
  )
}
