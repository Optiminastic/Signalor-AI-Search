import { SiteFavicon } from '@/features/catalyst/components/SiteFavicon'
import type { BrandMention } from '@/lib/api/geo-pillars'

/** One page elsewhere that mentions the brand: its site, title and the words around the mention. */
export function BrandMentionRow({ mention }: { mention: BrandMention }): JSX.Element {
  const { url, site, title, text, place, own } = mention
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
          {title}
        </a>
        <span className="block truncate text-[11.5px] text-[var(--cat-ink-3)]">
          {text ? `${site} · ${text}` : site}
        </span>
      </div>
      <span className="shrink-0 text-[var(--cat-ink-3)]">{own ? `${place} · Yours` : place}</span>
    </li>
  )
}
