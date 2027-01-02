import { SiteFavicon } from '@/features/catalyst/components/SiteFavicon'
import type { CitedSite, CitedSiteGroup } from '@/lib/api/cited-sites'

/** Rows in a box. The last one becomes "and N more" when there are more sites. */
const ROWS = 4

interface SiteGroupProps {
  title: string
  hint: string
  group: CitedSiteGroup
  /** The sites that can be ordered now stand out. */
  highlight?: boolean
}

function SiteRow({ site }: { site: CitedSite }): JSX.Element {
  return (
    <li className="flex items-center gap-2.5 py-1">
      <SiteFavicon domain={site.domain} size={20} />
      <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-[var(--cat-ink)]">
        {site.domain}
      </span>
      <span className="max-w-[55%] shrink-0 truncate text-[12px] text-[var(--cat-ink-3)]">
        {site.like
          ? `similar to ${site.like}`
          : `${site.prompts} ${site.prompts === 1 ? 'prompt' : 'prompts'}`}
      </span>
    </li>
  )
}

/** One box of the popup: how many sites, what can be done with them, and the most used ones. */
export function SiteGroup({ title, hint, group, highlight = false }: SiteGroupProps): JSX.Element {
  const rows = group.count > ROWS ? group.sites.slice(0, ROWS - 1) : group.sites
  const more = group.count - rows.length
  return (
    <section
      className={`min-w-0 rounded-[14px] border px-4 py-3 ${
        highlight ? 'border-primary/35 bg-primary/5' : 'border-[var(--cat-border)]'
      }`}
    >
      <div className="flex items-center gap-3">
        <span className="text-[30px] leading-9 font-bold text-[var(--cat-ink)] tabular-nums">
          {group.count}
        </span>
        <div className="min-w-0">
          <h3 className="text-[14px] leading-[19px] font-semibold text-[var(--cat-ink)]">
            {title}
          </h3>
          <p className="text-[12.5px] leading-4 text-[var(--cat-ink-2)]">{hint}</p>
        </div>
      </div>
      <ul className="mt-2">
        {rows.map(site => (
          <SiteRow key={site.domain} site={site} />
        ))}
        {more > 0 && (
          <li className="py-1 pl-[30px] text-[13px] text-[var(--cat-ink-3)]">and {more} more</li>
        )}
      </ul>
    </section>
  )
}
