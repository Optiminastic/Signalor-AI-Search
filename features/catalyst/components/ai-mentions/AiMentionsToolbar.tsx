'use client'

import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { ToolbarSelect } from '@/features/catalyst/components/ToolbarSelect'
import { relativeTime } from '@/features/catalyst/live-visitors'
import type { AiMentions } from '@/lib/api/ai-mentions'
import { RefreshCw } from '@/lib/icons'

interface AiMentionsToolbarProps {
  data: AiMentions
  running: boolean
  onRefresh: () => void
  onMarket: (code: string) => void
}

function status(data: AiMentions, running: boolean): string {
  if (running) return 'Refreshing… this takes a minute or two.'
  const date = data.latest?.date
  const when = date ? `Updated ${relativeTime(date)}` : 'Not refreshed yet'
  return `${when} · ChatGPT data is ${data.chatgpt_market} English; Google AI Overviews are ${data.market.name}.`
}

/** Title, what the numbers cover, the market picker and Refresh. */
export function AiMentionsToolbar({
  data,
  running,
  onRefresh,
  onMarket,
}: AiMentionsToolbarProps): JSX.Element {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="min-w-0">
        <h2 className="text-[15px] font-semibold text-[var(--cat-ink)]">AI mentions</h2>
        <p className="text-[12.5px] text-[var(--cat-ink-3)]" aria-live="polite">
          {status(data, running)}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <ToolbarSelect
          label="Market"
          value={data.market.code}
          options={data.markets.map(m => ({ value: m.code, label: m.name }))}
          onChange={onMarket}
        />
        <PrimaryButton icon={RefreshCw} onClick={onRefresh} disabled={running || !data.configured}>
          Refresh
        </PrimaryButton>
      </div>
    </div>
  )
}
