import { EngineLogo } from '@/features/catalyst/components/EngineLogo'
import { DomainTypeLabel } from '@/features/catalyst/components/overview/DomainTypeLabel'
import { SiteFavicon } from '@/features/catalyst/components/SiteFavicon'
import type { DomainCategory } from '@/features/catalyst/domain-categories'
import { engineLabel } from '@/features/catalyst/engine-logos'
import type { CitedPage } from '@/lib/api/geo-pillars'

interface CitedGapRowProps {
  page: CitedPage
  type: DomainCategory | undefined
}

/** A page AI uses that leaves the brand out: its site and type, who it names, which engines use it. */
export function CitedGapRow({ page, type }: CitedGapRowProps): JSX.Element {
  const { url, site, title, answers, engines, prompts, names } = page
  return (
    <li className="flex items-start gap-3 py-2.5 text-[12.5px]">
      <span className="mt-0.5">
        <SiteFavicon domain={site} size={18} />
      </span>
      <div className="min-w-0 flex-1">
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="block truncate font-medium text-[var(--cat-ink)] hover:underline"
        >
          {title || url}
        </a>
        <span className="flex min-w-0 flex-wrap items-center gap-x-2 text-[11.5px] text-[var(--cat-ink-3)]">
          <span className="truncate">{site}</span>
          {type && <DomainTypeLabel category={type} />}
          {names.length > 0 && (
            <span className="text-[var(--cat-ink-2)]">Names {names.join(', ')}</span>
          )}
        </span>
      </div>
      <span
        title={`Used for: ${prompts.join(' · ')}`}
        className="flex shrink-0 flex-col items-end gap-1 text-[11.5px] text-[var(--cat-ink-3)] tabular-nums"
      >
        {answers} {answers === 1 ? 'answer' : 'answers'}
        <span className="flex gap-1">
          {engines.map(engine => (
            <EngineLogo key={engine} name={engineLabel(engine)} size={14} />
          ))}
        </span>
      </span>
    </li>
  )
}
