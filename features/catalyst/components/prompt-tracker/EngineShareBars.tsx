import { EngineLogo } from '@/features/catalyst/components/EngineLogo'
import type { EngineShare } from '@/features/catalyst/prompt-list-trend'

interface BarProps {
  item: EngineShare
  /** True when another engine is the one picked. */
  dimmed: boolean
  selected: boolean
  onPick: () => void
}

function EngineBar({ item, dimmed, selected, onPick }: BarProps): JSX.Element {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onPick}
      title={selected ? 'Show all engines' : `Show only ${item.label}`}
      className={`flex w-full items-center gap-2.5 rounded-md px-1.5 py-[7px] text-left text-[13px] text-[var(--cat-ink)] transition-colors outline-none hover:bg-[var(--cat-hover)] focus-visible:bg-[var(--cat-hover)] ${dimmed ? 'opacity-45' : ''}`}
    >
      <EngineLogo name={item.label} size={18} />
      <span className="w-[70px] shrink-0 truncate">{item.label}</span>
      <span aria-hidden className="h-[13px] min-w-0 flex-1 rounded-[3px] bg-[var(--cat-track)]">
        <span
          className="cat-fill block h-full rounded-[3px] bg-[#e04a3d]"
          style={{ width: `${item.share ?? 0}%` }}
        />
      </span>
      {item.share === null ? (
        <span className="shrink-0 text-[12px] text-[var(--cat-ink-3)]">No responses yet</span>
      ) : (
        <>
          <span className="w-9 shrink-0 text-right font-semibold tabular-nums">{item.share}%</span>
          <span className="shrink-0 text-right text-[12px] whitespace-nowrap text-[var(--cat-ink-3)] tabular-nums">
            {item.mentions} of {item.answers}
          </span>
        </>
      )}
    </button>
  )
}

interface EngineShareBarsProps {
  shares: EngineShare[]
  /** Picked engine key, '' for all. */
  engine: string
  onEngine: (engine: string) => void
}

/** How often each AI engine names you. Picking one narrows the page to its answers. */
export function EngineShareBars({ shares, engine, onEngine }: EngineShareBarsProps): JSX.Element {
  return (
    <div className="-mx-1.5 mt-2">
      {shares.map(item => (
        <EngineBar
          key={item.engine}
          item={item}
          selected={engine === item.engine}
          dimmed={engine !== '' && engine !== item.engine}
          onPick={() => onEngine(engine === item.engine ? '' : item.engine)}
        />
      ))}
    </div>
  )
}
