import { TickBar } from '@/features/catalyst/components/brands/BrandBits'
import { Card } from '@/features/catalyst/components/Card'
import { CardHead } from '@/features/catalyst/components/CardHead'
import { BLUE } from '@/features/catalyst/constants'
import type { CommunityVoice } from '@/lib/api/agent-mode-community'

interface ShareOfVoiceCardProps {
  voices: CommunityVoice[]
}

/** Threads naming you versus each competitor, as a share of all named mentions. */
export function ShareOfVoiceCard({ voices }: ShareOfVoiceCardProps): JSX.Element {
  const total = voices.reduce((sum, v) => sum + v.threads, 0)
  return (
    <Card draw="voices">
      <CardHead title="Share of voice" />
      <p className="mb-1 text-[12px] text-[var(--cat-ink-3)]">
        Threads that name each brand in their title or snippet.
      </p>
      {total === 0 ? (
        <p className="py-3 text-[12.5px] text-[var(--cat-ink-3)]">
          No thread names you or a competitor yet.
        </p>
      ) : (
        <ul className="flex flex-col gap-2.5 pt-1">
          {voices.map(v => (
            <li key={v.name} className="flex flex-col gap-1">
              <span className="flex items-baseline justify-between gap-2 text-[12.5px]">
                <span
                  className={`truncate text-[var(--cat-ink)] ${v.isBrand ? 'font-semibold' : 'font-medium'}`}
                >
                  {v.isBrand ? `${v.name} (you)` : v.name}
                </span>
                <span className="shrink-0 text-[var(--cat-ink-3)] tabular-nums">{v.threads}</span>
              </span>
              <TickBar value={(v.threads / total) * 100} color={v.isBrand ? undefined : BLUE} />
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
