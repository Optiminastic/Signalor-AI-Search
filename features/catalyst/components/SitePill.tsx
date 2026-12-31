import { SiteFavicon } from '@/features/catalyst/components/SiteFavicon'

/** The pill's look, for links that need their own element. */
export const SITE_PILL =
  'inline-flex w-max max-w-full items-center gap-2 rounded-full bg-[var(--cat-hover)] py-1.5 pr-3 pl-2 font-semibold text-[var(--cat-ink)]'

/** A website as a pill: its logo and domain. */
export function SitePill({ domain }: { domain: string }): JSX.Element {
  return (
    <span className={`${SITE_PILL} text-[13px]`}>
      <SiteFavicon domain={domain} size={16} />
      <span className="min-w-0 [overflow-wrap:anywhere]">{domain.replace(/^www\./, '')}</span>
    </span>
  )
}
