import { SignalorMark } from '@/components/SignalorMark'
import type { Integration } from '@/features/catalyst/components/agent-page/tools/integrations-model'

const LOGO_PX = 20
/** White in both themes, so a dark mark (Notion, Buffer) stays visible in dark mode. */
const TILE =
  'grid size-8 shrink-0 place-items-center overflow-hidden rounded-lg border border-[var(--cat-border)] bg-white'

interface IntegrationLogoProps {
  item: Pick<Integration, 'logo' | 'name'>
}

/** A tool's logo on a small tile; our own mark for what Signalor provides, an initial when there is none. */
export function IntegrationLogo({ item }: IntegrationLogoProps): JSX.Element {
  if (item.logo === 'signalor') {
    return (
      <span className={TILE}>
        <SignalorMark className="size-[18px] text-[#e04a3d]" />
      </span>
    )
  }
  if (!item.logo) {
    return (
      <span className={`${TILE} text-[13px] font-semibold text-neutral-600`}>
        {item.name.charAt(0)}
      </span>
    )
  }
  return (
    <span className={TILE}>
      {/* Local files and an external logo host: a plain img, like the dashboard's other logos. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={item.logo}
        alt=""
        width={LOGO_PX}
        height={LOGO_PX}
        loading="lazy"
        className="size-5 object-contain"
      />
    </span>
  )
}
