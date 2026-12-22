import type { BoardPanel, FeatureTone } from '@/features/site/lib/feature-pages/types'
import { cn } from '@/features/site/lib/utils'

interface FeatureBoardProps {
  panels: BoardPanel[]
}

const TONE: Record<FeatureTone, string> = {
  good: 'bg-success/10 text-success',
  bad: 'bg-primary/10 text-primary-ink',
  warn: 'bg-warning/10 text-warning',
  neutral: 'bg-muted text-foreground',
}

/** Mock product view under the hero: two or three white panels on a tray. */
export function FeatureBoard({ panels }: FeatureBoardProps): React.JSX.Element {
  return (
    <figure className="relative mx-auto max-w-5xl">
      <div className="bg-muted/70 ring-border rounded-2xl p-2 shadow-sm ring-1 backdrop-blur-sm">
        <div className={cn('grid gap-2', panels.length > 1 && 'lg:grid-cols-[1.25fr_1fr]')}>
          {panels.map(panel => (
            <div key={panel.title} className="rounded-xl bg-white p-4 shadow-xs sm:p-5">
              <p className="text-primary-ink mb-2 text-[11px] font-semibold tracking-[0.14em] uppercase">
                {panel.title}
              </p>
              <ul className="divide-border divide-y">
                {panel.rows.map(row => (
                  <li key={row.label} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <p className="text-foreground text-[13.5px] leading-snug">{row.label}</p>
                      {row.meta && (
                        <p className="text-muted-foreground mt-0.5 text-[12px]">{row.meta}</p>
                      )}
                    </div>
                    <span
                      className={cn(
                        'shrink-0 rounded-full px-2 py-px text-[11px] font-semibold whitespace-nowrap',
                        TONE[row.tone ?? 'neutral'],
                      )}
                    >
                      {row.value}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <figcaption className="text-muted-foreground mt-3 text-center text-[12px]">
        Example data for illustration.
      </figcaption>
    </figure>
  )
}
