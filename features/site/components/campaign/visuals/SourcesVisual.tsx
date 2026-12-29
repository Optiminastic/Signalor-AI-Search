import { SAMPLE_SOURCES } from '@/features/site/components/campaign/visuals/visual-sample'
import { VisualCard } from '@/features/site/components/campaign/visuals/VisualCard'
import { HomeTickBar } from '@/features/site/components/home/HomeTickBar'

const TICKS = 12

/** The sites AI cites most, and whether each one mentions the brand. */
export function SourcesVisual(): JSX.Element {
  return (
    <VisualCard title="Sources AI cites">
      <ul className="mt-2">
        {SAMPLE_SOURCES.map(source => (
          <li
            key={source.site}
            className="border-border flex items-center justify-between gap-3 border-b py-3 last:border-b-0 last:pb-0"
          >
            <div className="min-w-0">
              <p className="text-foreground text-[13px] leading-snug font-medium">{source.site}</p>
              <p
                className={
                  source.mentionsBrand
                    ? 'text-success mt-0.5 text-[12px]'
                    : 'text-muted-foreground mt-0.5 text-[12px]'
                }
              >
                {source.mentionsBrand ? 'Mentions you' : 'Not mentioned yet'}
              </p>
            </div>
            <span className="flex shrink-0 items-center gap-2">
              <HomeTickBar value={source.cited} label={source.site} ticks={TICKS} />
              <span className="text-foreground w-8 text-right text-[12.5px] font-semibold tabular-nums">
                {source.cited}%
              </span>
            </span>
          </li>
        ))}
      </ul>
    </VisualCard>
  )
}
