import { gapCategory } from '@/features/catalyst/components/backlinks/gap-categories'
import { DomainTypeLabel } from '@/features/catalyst/components/overview/DomainTypeLabel'
import { SiteFavicon } from '@/features/catalyst/components/SiteFavicon'
import type { DomainCategory } from '@/features/catalyst/domain-categories'
import type { OpenSite } from '@/lib/api/prompts'

/** What to do on each kind of open site, since a placement there can't be bought. */
const HOW_TO: Partial<Record<DomainCategory, string>> = {
  social: 'Post and reply from your own account',
  forums: 'Answer questions openly, as your brand',
  video: 'Publish a video that answers the prompt',
  blogs: 'Publish your own article there',
  docs: 'Publish useful docs or code there',
  institutional: 'Earn a mention with facts others can cite',
  research: 'Publish data others can cite',
}
const DEFAULT_HOW_TO = 'Take part from your own account'

function OpenSiteRow({ site }: { site: OpenSite }): JSX.Element {
  const category = gapCategory(site)
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-[var(--cat-border)] py-3 last:border-0">
      <span className="min-w-0 flex-1 basis-[230px]">
        <span className="flex min-w-0 items-center gap-2">
          <SiteFavicon domain={site.domain} size={18} />
          <span className="truncate text-[13.5px] font-semibold text-[var(--cat-ink)]">
            {site.domain}
          </span>
        </span>
        {category && (
          <span className="mt-0.5 block">
            <DomainTypeLabel category={category} />
          </span>
        )}
        <span className="mt-0.5 block text-[11.5px] text-[var(--cat-ink-3)]">
          Cited in {site.prompts_won} of your prompts where you were missing · {site.citations}{' '}
          citations
        </span>
      </span>
      <span className="text-[12px] text-[var(--cat-ink-2)]">
        {(category && HOW_TO[category]) ?? DEFAULT_HOW_TO}
      </span>
    </li>
  )
}

/** Open platforms AI also cites: no link is for sale there, you take part yourself. */
export function OpenSites({ sites }: { sites: OpenSite[] }): JSX.Element | null {
  if (sites.length === 0) return null
  return (
    <section aria-labelledby="open-sites-heading" className="mt-5">
      <h3 id="open-sites-heading" className="text-[13px] font-semibold text-[var(--cat-ink)]">
        Open sites AI also cites
      </h3>
      <p className="mt-0.5 text-[12px] text-[var(--cat-ink-3)]">
        Links on these sites can&apos;t be bought. You get cited by taking part yourself.
      </p>
      <ul className="mt-1">
        {sites.map(site => (
          <OpenSiteRow key={site.domain} site={site} />
        ))}
      </ul>
    </section>
  )
}
