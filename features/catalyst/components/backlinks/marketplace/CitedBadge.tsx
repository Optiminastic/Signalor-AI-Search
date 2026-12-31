import { GREEN } from '@/features/catalyst/constants'

/** AI cited this site in the brand's own tracked answers. */
export function CitedBadge(): JSX.Element {
  return (
    <span
      className="shrink-0 rounded-sm px-1.5 py-px text-[11px] font-semibold"
      style={{ color: GREEN, background: 'color-mix(in srgb, currentColor 12%, transparent)' }}
    >
      AI cites this site
    </span>
  )
}
