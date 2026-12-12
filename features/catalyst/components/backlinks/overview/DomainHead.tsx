import type { CompareRow } from '@/lib/api/backlinkExplorer'

import { seriesColor, shortDomain } from './compare-format'

/** A narrow column header for one compared domain: its chart colour and short name. */
export function DomainHead({ domain, rows }: { domain: string; rows: CompareRow[] }): JSX.Element {
  const index = Math.max(
    rows.findIndex(r => r.domain === domain),
    0,
  )
  return (
    <th scope="col" title={domain} className="px-3 py-2.5 text-right font-medium whitespace-nowrap">
      <span className="inline-flex items-center gap-1.5">
        <span className="h-2 w-2 rounded-full" style={{ background: seriesColor(index) }} />
        {shortDomain(domain)}
      </span>
    </th>
  )
}
