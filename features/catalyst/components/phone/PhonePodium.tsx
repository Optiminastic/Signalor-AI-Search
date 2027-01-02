import { BrandLogo } from '@/components/onboarding/brand-logo'
import type { LeaderEntry } from '@/features/catalyst/overview-metrics'
import { cn } from '@/lib/utils'

/** Second, first, third: how a podium stands. */
const PLACES = [1, 0, 2]
const LOWEST = 96
const HIGHEST = 190

/** Taller for more visibility, but always tall enough for its number. */
function height(value: number, top: number): number {
  return top > 0 ? Math.round(LOWEST + (value / top) * (HIGHEST - LOWEST)) : LOWEST
}

function Place({ entry, top }: { entry: LeaderEntry; top: number }): JSX.Element {
  return (
    <li className="flex min-w-0 flex-1 flex-col items-center">
      <BrandLogo site={entry.domain} name={entry.name} size="lg" />
      <p className="mt-2 mb-2 line-clamp-2 w-full text-center text-[14.5px] leading-tight font-semibold break-words">
        {entry.isBrand ? 'You' : entry.name}
      </p>
      <div
        className={cn(
          'flex w-full flex-col items-center rounded-t-[18px] px-1 pt-3.5 text-center',
          entry.isBrand ? 'bg-[#c13b2f] text-white' : 'bg-[var(--cat-card)]',
        )}
        style={{ height: height(entry.value, top) }}
      >
        <p className="text-[23px] leading-none font-bold tracking-tight tabular-nums">
          {entry.value}%
        </p>
        {entry.named !== undefined && (
          <p className={cn('mt-1.5 text-[13px]', !entry.isBrand && 'text-[var(--cat-ink-3)]')}>
            {entry.named} {entry.named === 1 ? 'answer' : 'answers'}
          </p>
        )}
      </div>
    </li>
  )
}

/** The three brands AI names most. Yours is the red one, wherever it stands. */
export function PhonePodium({ leaders }: { leaders: LeaderEntry[] }): JSX.Element {
  const top = leaders[0]?.value ?? 0
  const places = PLACES.map(i => leaders[i]).filter(entry => entry !== undefined)
  return (
    <ol className="mx-3.5 flex items-end gap-1.5 px-1">
      {places.map(entry => (
        <Place key={entry.key} entry={entry} top={top} />
      ))}
    </ol>
  )
}
