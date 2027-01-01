import type { ReactNode } from 'react'

import {
  engineMap,
  LINE_HEIGHT,
  shortName,
} from '@/features/catalyst/components/cited-sites/engine-map'
import { EngineLogo } from '@/features/catalyst/components/EngineLogo'
import { SiteFavicon } from '@/features/catalyst/components/SiteFavicon'
import { engineLabel } from '@/features/catalyst/engine-logos'
import type { CitedSite } from '@/lib/api/cited-sites'

const COMPACT_LINES = 44
const TILE = 'grid size-11 place-items-center rounded-xl sm:size-12'
const WHITE = 'border border-[var(--cat-border)] bg-[var(--cat-card)]'

interface NodeProps {
  x: number
  /** Share of the row the node may use, so names never run into each other. */
  width: number
  name: string
  you?: boolean
  children: ReactNode
}

function SiteNode({ x, width, name, you = false, children }: NodeProps): JSX.Element {
  return (
    <span
      className="absolute top-0 flex -translate-x-1/2 flex-col items-center gap-1.5 px-0.5"
      style={{ left: `${x}%`, width: `${width}%` }}
    >
      <span className={`${TILE} ${you ? 'bg-primary-strong text-white' : WHITE}`}>{children}</span>
      <span
        title={name}
        className={`w-full text-center text-[11.5px] leading-[15px] font-semibold ${
          you ? 'text-primary-ink' : 'truncate text-[var(--cat-ink)]'
        }`}
      >
        {name}
      </span>
    </span>
  )
}

function Lines({ paths, height }: { paths: string[]; height: number }): JSX.Element {
  return (
    <svg
      viewBox={`0 0 100 ${LINE_HEIGHT}`}
      preserveAspectRatio="none"
      className="block w-full"
      style={{ height }}
      aria-hidden
    >
      {paths.map((d, i) => (
        <path
          key={i}
          d={d}
          fill="none"
          stroke="var(--color-primary)"
          strokeOpacity={0.45}
          strokeWidth={1.6}
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  )
}

interface EngineMapProps {
  sites: CitedSite[]
  /** False when AI already cited the brand's own site: then "Not connected" would be untrue. */
  showYou: boolean
  /** Lower, for the popup on a phone. */
  compact?: boolean
}

/** Which AI engine cited which site, and that none of them cited the brand's own. */
export function EngineMap({ sites, showYou, compact = false }: EngineMapProps): JSX.Element {
  const map = engineMap(sites, showYou)
  const width = 100 / (sites.length + (showYou ? 1 : 0))
  // "Not connected" takes two lines on a phone, so only its row needs the full height.
  const names = compact && !showYou ? 'h-[66px]' : 'h-[82px] sm:h-[70px]'
  return (
    <div
      className={`rounded-[14px] bg-[var(--cat-hover)] px-3 ${compact ? 'pt-3 pb-1.5' : 'pt-3.5 pb-3'}`}
    >
      <div className="relative h-[46px]">
        {map.engines.map(({ key, x }) => (
          <span
            key={key}
            className={`absolute grid size-[46px] -translate-x-1/2 place-items-center rounded-full ${WHITE}`}
            style={{ left: `${x}%` }}
          >
            <EngineLogo name={engineLabel(key)} size={22} />
          </span>
        ))}
      </div>
      <Lines paths={map.lines} height={compact ? COMPACT_LINES : LINE_HEIGHT} />
      <div className={`relative ${names}`}>
        {map.sites.map(({ key, x }) => (
          <SiteNode key={key} x={x} width={width} name={shortName(key)}>
            <SiteFavicon domain={key} size={26} />
          </SiteNode>
        ))}
        {map.you !== undefined && (
          <SiteNode x={map.you} width={width} name="Not connected" you>
            <span className="text-[13.5px] font-bold">You</span>
          </SiteNode>
        )}
      </div>
    </div>
  )
}
