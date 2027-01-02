import { SiteFavicon } from '@/features/catalyst/components/SiteFavicon'
import type { CitedSiteGroup } from '@/lib/api/cited-sites'

const ROWS = 3

interface PhoneSitesBoxProps {
  title: string
  hint: string
  group: CitedSiteGroup
  /** The sites that can be ordered now stand out. */
  highlight?: boolean
}

/**
 * One box of the phone popup: how many sites, what can be done with them, and the first few
 * (left out on a very short screen; the picture above already shows the top ones).
 */
export function PhoneSitesBox(props: PhoneSitesBoxProps): JSX.Element {
  const { title, hint, group, highlight = false } = props
  const rows = group.sites.slice(0, ROWS)
  const more = group.count - rows.length
  return (
    <section
      className={`min-w-0 rounded-2xl border px-3 py-3 ${
        highlight ? 'border-primary/35 bg-primary/5' : 'border-[var(--cat-border)]'
      }`}
    >
      <p className="text-[26px] leading-none font-bold tracking-tight tabular-nums">
        {group.count}
      </p>
      <h3 className="mt-2 text-[15.5px] leading-tight font-semibold">{title}</h3>
      <p className="mt-0.5 text-[13px] text-[var(--cat-ink-2)] [@media(max-height:620px)]:hidden">
        {hint}
      </p>
      <ul className="mt-2.5 flex flex-col gap-2 text-[13px] [@media(max-height:620px)]:hidden">
        {rows.map(site => (
          <li key={site.domain} className="flex items-center gap-2 font-medium">
            <SiteFavicon domain={site.domain} size={20} />
            <span className="min-w-0">
              <span className="block truncate">{site.domain}</span>
              {site.like && (
                <span className="block truncate text-[12px] font-normal text-[var(--cat-ink-3)]">
                  like {site.like}
                </span>
              )}
            </span>
          </li>
        ))}
        {more > 0 && <li className="pl-7 text-[var(--cat-ink-3)]">and {more} more</li>}
      </ul>
    </section>
  )
}
