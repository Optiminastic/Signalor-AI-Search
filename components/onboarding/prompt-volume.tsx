import type { PromptVolumeRow } from '@/lib/api/onboarding-profile'
import { ChartNoAxesColumn } from '@/lib/icons'

/** Google reports searches in steps of 10, so nothing reported means fewer than that. */
const SMALLEST = 10
const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 })

export function volumeText(volume: number): string {
  return volume < SMALLEST ? `<${SMALLEST}` : compact.format(volume)
}

/** "in India", "in the United States" or "worldwide". */
export function placeText(market: string): string {
  if (market === 'Worldwide') return 'worldwide'
  return market.startsWith('United') ? `in the ${market}` : `in ${market}`
}

/** What the number means, naming the search term it was measured for. */
export function volumeMeaning({ volume, keyword }: PromptVolumeRow, market: string): string {
  if (volume === null) return "Search volume isn't available for this prompt"
  const count =
    volume < SMALLEST ? `Fewer than ${SMALLEST}` : `About ${volume.toLocaleString('en')}`
  return `${count} Google searches a month ${placeText(market)} for "${keyword}"`
}

interface PromptVolumeProps {
  /** Undefined until the lookup covers this prompt. */
  row: PromptVolumeRow | undefined
  market: string
  loading: boolean
  /** Leave out "/mo" where a column heading already says it. */
  bare?: boolean
}

/** Monthly Google searches for one prompt's topic: icon and number, explained on hover. */
export function PromptVolume({
  row,
  market,
  loading,
  bare = false,
}: PromptVolumeProps): JSX.Element | null {
  if (!row) {
    return loading ? (
      <span
        aria-hidden
        className="h-3 w-12 animate-pulse rounded bg-neutral-100 motion-reduce:animate-none"
      />
    ) : null
  }
  const meaning = volumeMeaning(row, market)
  return (
    <span
      title={meaning}
      className="flex items-center gap-1.5 text-[13px] leading-5 whitespace-nowrap tabular-nums"
    >
      <ChartNoAxesColumn className="text-primary h-3.5 w-3.5 shrink-0" aria-hidden />
      <span aria-hidden>
        {row.volume === null ? (
          '—'
        ) : (
          <>
            <span className="text-foreground font-semibold">{volumeText(row.volume)}</span>
            {!bare && <span className="text-neutral-500"> /mo</span>}
          </>
        )}
      </span>
      <span className="sr-only">{meaning}</span>
    </span>
  )
}
