import { TickBar } from '@/features/catalyst/components/brands/BrandBits'
import { EngineLogo } from '@/features/catalyst/components/EngineLogo'
import { engineLabel } from '@/features/catalyst/engine-logos'
import type { EngineEntry } from '@/features/catalyst/overview-engines'

const TICKS = 16

function rankNote({ rank, of }: EngineEntry): string {
  return rank === null || of === null ? '' : `, rank ${rank} of ${of}`
}

/** One engine: your visibility as a tick meter, the percentage, and your rank there. */
function EngineRow({ entry }: { entry: EngineEntry }): JSX.Element {
  const name = engineLabel(entry.engine)
  return (
    <li
      className="flex items-center gap-2.5 text-[12px]"
      aria-label={`${name}: ${entry.value}% of responses name you${rankNote(entry)}`}
    >
      <EngineLogo name={entry.engine} size={14} />
      <span className="w-[76px] shrink-0 truncate text-[var(--cat-ink-2)]">{name}</span>
      <TickBar value={entry.value} ticks={TICKS} showValue={false} />
      <span className="ml-auto w-[44px] shrink-0 text-right font-semibold text-[var(--cat-ink)] tabular-nums">
        {entry.value}%
      </span>
      <span className="w-[26px] shrink-0 text-right text-[11px] text-[var(--cat-ink-3)] tabular-nums">
        {entry.rank === null ? '-' : `#${entry.rank}`}
      </span>
    </li>
  )
}

/** Your visibility on each AI engine, one row per engine, strongest first. */
export function EngineBars({ engines }: { engines: EngineEntry[] }): JSX.Element {
  return (
    <ul className="flex flex-col gap-3">
      {engines.map(entry => (
        <EngineRow key={entry.engine} entry={entry} />
      ))}
    </ul>
  )
}
