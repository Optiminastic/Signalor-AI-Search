import { Search } from 'lucide-react'

import { FLAG_LOOK } from '@/features/catalyst/components/agent-page/brain/brain-look'
import {
  FLAGS,
  shareUsed,
  type BrainStats,
  type Flag,
} from '@/features/catalyst/components/agent-page/brain/brain-model'
import { TickBar } from '@/features/catalyst/components/brands/BrandBits'

interface BrainToolbarProps {
  stats: BrainStats
  alwaysLoaded: { used: number; cap: number }
  search: string
  onSearch: (search: string) => void
  flags: readonly Flag[]
  onFlags: (flags: Flag[]) => void
}

const CHIP =
  'inline-flex h-[34px] shrink-0 items-center gap-1.5 rounded-md border px-2.5 text-[12.5px] font-medium transition-colors focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none'
const CHIP_OFF =
  'border-[var(--cat-border)] bg-[var(--cat-card)] text-[var(--cat-ink)] hover:bg-[var(--cat-hover)]'
const CHIP_ON = 'border-[#e04a3d]/40 bg-primary/10 text-primary-ink'
const PERCENT = 100

interface FlagChipProps {
  flag: Flag
  count: number
  on: boolean
  onToggle: (flag: Flag) => void
}

function FlagChip({ flag, count, on, onToggle }: FlagChipProps): JSX.Element {
  const look = FLAG_LOOK[flag]
  const Icon = look.icon
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => onToggle(flag)}
      className={`${CHIP} ${on ? CHIP_ON : CHIP_OFF}`}
    >
      <Icon size={14} strokeWidth={1.9} aria-hidden="true" />
      {look.filter}
      <span className="tabular-nums opacity-70">{count}</span>
    </button>
  )
}

/** How much text every chat and run starts with, against the most it can be. */
function AlwaysLoaded({ used, cap }: { used: number; cap: number }): JSX.Element {
  return (
    <div className="ml-auto flex items-center gap-2.5 text-[12px] text-[var(--cat-ink-2)]">
      <span>Always told</span>
      <TickBar value={shareUsed({ used, cap }) * PERCENT} showValue={false} ticks={16} />
      <span className="font-semibold text-[var(--cat-ink)] tabular-nums">
        {used.toLocaleString()} of {cap.toLocaleString()} characters
      </span>
    </div>
  )
}

/** Search, the "needs you" filters (only the ones with something in them), and the always-told meter. */
export function BrainToolbar(props: BrainToolbarProps): JSX.Element {
  const { stats, alwaysLoaded, search, onSearch, flags, onFlags } = props
  const toggle = (flag: Flag): void =>
    onFlags(flags.includes(flag) ? flags.filter(on => on !== flag) : [...flags, flag])
  const shown = FLAGS.filter(flag => stats.flags[flag] > 0 || flags.includes(flag))
  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-[var(--cat-border)] bg-[var(--cat-card)] p-2">
      <label className="relative min-w-44 flex-1 sm:max-w-64">
        <span className="sr-only">Search the brain</span>
        <Search
          size={14}
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-[var(--cat-ink-3)]"
        />
        <input
          value={search}
          onChange={event => onSearch(event.target.value)}
          placeholder="Search"
          className="h-[34px] w-full rounded-md border border-[var(--cat-border)] bg-transparent pr-2.5 pl-8 text-[13px] text-[var(--cat-ink)] placeholder:text-[var(--cat-ink-3)] focus:border-[#e04a3d]/50 focus:outline-none"
        />
      </label>
      {shown.map(flag => (
        <FlagChip
          key={flag}
          flag={flag}
          count={stats.flags[flag]}
          on={flags.includes(flag)}
          onToggle={toggle}
        />
      ))}
      <AlwaysLoaded {...alwaysLoaded} />
    </div>
  )
}
