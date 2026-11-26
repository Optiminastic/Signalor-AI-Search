import { EngineLogo } from '@/features/catalyst/components/EngineLogo'
import { STRENGTH_COLOR, strengthOf } from '@/features/catalyst/components/overview/PromptBand'
import { engineLabel } from '@/features/catalyst/engine-logos'
import type { EngineHit, PromptEntry } from '@/features/catalyst/overview-prompts'

/** Prompts listed on the Overview; the full list lives on the Prompts page. */
export const PROMPTS_SHOWN = 5
const LOGO = 15
const HIT_TEXT: Record<EngineHit, string> = {
  named: 'named you',
  missed: 'did not name you',
  none: 'has not answered yet',
}

function Hit({ engine, hit }: { engine: string; hit: EngineHit }): JSX.Element {
  const label = `${engineLabel(engine)} ${HIT_TEXT[hit]}`
  if (hit === 'none') {
    return (
      <span
        title={label}
        aria-label={label}
        className="inline-block shrink-0 rounded-full border border-dashed border-[var(--cat-ink-3)]"
        style={{ width: LOGO, height: LOGO }}
      />
    )
  }
  return (
    <span
      title={label}
      aria-label={label}
      className={hit === 'missed' ? 'opacity-20 grayscale' : ''}
    >
      <EngineLogo name={engine} size={LOGO} />
    </span>
  )
}

function PromptRow({ entry, engines }: { entry: PromptEntry; engines: string[] }): JSX.Element {
  return (
    <li className="flex items-center gap-3 py-1.5 text-[13px]">
      <span
        aria-hidden
        className="size-2 shrink-0 rounded-[2px]"
        style={{ backgroundColor: STRENGTH_COLOR[strengthOf(entry.visibility)] }}
      />
      <span className="min-w-0 flex-1 truncate text-[var(--cat-ink)]" title={entry.prompt}>
        {entry.prompt}
      </span>
      <span className="hidden shrink-0 items-center gap-1 @[440px]:flex">
        {engines.map((engine, i) => (
          <Hit key={engine} engine={engine} hit={entry.hits[i] ?? 'none'} />
        ))}
      </span>
      <span className="w-[44px] shrink-0 text-right font-semibold text-[var(--cat-ink)] tabular-nums">
        {entry.visibility}%
      </span>
      <span className="w-[40px] shrink-0 text-right text-[12px] text-[var(--cat-ink-3)] tabular-nums">
        {entry.avgPosition === null ? '-' : `#${entry.avgPosition.toFixed(1)}`}
      </span>
    </li>
  )
}

interface PromptListProps {
  /** Best first. */
  prompts: PromptEntry[]
  engines: string[]
}

/** Your best tracked prompts: which engines named you, your visibility and position. */
export function PromptList({ prompts, engines }: PromptListProps): JSX.Element {
  return (
    <div className="@container">
      <div className="flex items-center gap-3 border-b border-[var(--cat-card-border)] pb-1.5 text-[11.5px] font-medium text-[var(--cat-ink-3)]">
        <span className="min-w-0 flex-1">Top prompts</span>
        <span className="hidden @[440px]:inline">Engines</span>
        <span className="w-[44px] text-right">Visibility</span>
        <span className="w-[40px] text-right">Position</span>
      </div>
      <ol className="divide-y divide-[var(--cat-card-border)]">
        {prompts.slice(0, PROMPTS_SHOWN).map(entry => (
          <PromptRow key={entry.id} entry={entry} engines={engines} />
        ))}
      </ol>
    </div>
  )
}
