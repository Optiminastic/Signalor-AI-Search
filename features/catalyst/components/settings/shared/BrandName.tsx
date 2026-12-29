import { BrandFavicon } from '@/features/catalyst/components/competitors/BrandFavicon'

interface BrandNameProps {
  name: string
  domain: string
  color?: string
}

/** A brand's icon and name on one line; long names are cut, not wrapped. */
export function BrandName({ name, domain, color = '#e04a3d' }: BrandNameProps): JSX.Element {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <BrandFavicon domain={domain} name={name} color={color} size={18} />
      <span className="truncate font-medium" title={name}>
        {name}
      </span>
    </span>
  )
}
