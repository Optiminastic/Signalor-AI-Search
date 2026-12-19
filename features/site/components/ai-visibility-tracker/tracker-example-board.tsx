import type { ReactNode } from 'react'

import type { TrackerEngine, TrackerStat } from '@/features/site/lib/ai-visibility-trackers'
import { boldRuns } from '@/features/site/lib/ai-visibility-trackers'
import { cn } from '@/features/site/lib/utils'

interface TrackerExampleBoardProps {
  example: TrackerEngine['example']
}

const STAT_TONE: Record<NonNullable<TrackerStat['tone']>, string> = {
  good: 'bg-success/10 text-success',
  bad: 'bg-primary/10 text-primary-ink',
  neutral: 'bg-muted text-foreground',
}

function sourceTone(kind: string): string {
  if (kind === 'Your site') return 'bg-success/10 text-success'
  if (kind === 'Competitor') return 'bg-primary/10 text-primary-ink'
  return 'bg-muted text-muted-foreground'
}

/** Mock result as three panels: the answer, the brand's standing, the sources. */
export function TrackerExampleBoard({ example }: TrackerExampleBoardProps): React.JSX.Element {
  return (
    <figure className="relative mx-auto max-w-5xl">
      <div className="bg-muted/70 ring-border rounded-2xl p-2 shadow-sm ring-1 backdrop-blur-sm">
        <div className="grid gap-2 lg:grid-cols-[1.2fr_1fr_1fr]">
          <Panel title={example.label}>
            <p className="text-foreground text-[15px] leading-snug font-semibold">
              {example.prompt}
            </p>
            <p className="bg-muted/60 text-foreground/85 mt-3 rounded-lg px-3 py-2.5 text-[13px] leading-relaxed">
              {boldRuns(example.answer).map((run, index) =>
                run.bold ? (
                  <strong key={index} className="text-foreground font-semibold">
                    {run.text}
                  </strong>
                ) : (
                  <span key={index}>{run.text}</span>
                ),
              )}
            </p>
            <p className="text-muted-foreground mt-2.5 text-[12px] leading-relaxed">
              {example.note}
            </p>
          </Panel>
          <Panel title={example.statsTitle}>
            <dl className="divide-border -my-1.5 divide-y">
              {example.stats.map(stat => (
                <div key={stat.label} className="flex items-center justify-between gap-3 py-2">
                  <dt className="text-foreground text-[13px]">{stat.label}</dt>
                  <dd
                    className={cn(
                      'rounded-full px-2 py-px text-[11px] font-semibold whitespace-nowrap',
                      STAT_TONE[stat.tone ?? 'neutral'],
                    )}
                  >
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
          </Panel>
          <Panel title={example.sourcesTitle}>
            <ol className="divide-border -my-1.5 divide-y">
              {example.sources.map((source, index) => (
                <li key={source.domain} className="flex items-center gap-2.5 py-2">
                  <span className="text-muted-foreground w-3 shrink-0 text-[12px] tabular-nums">
                    {index + 1}
                  </span>
                  <span className="text-foreground min-w-0 font-mono text-[12px] break-all">
                    {source.domain}
                  </span>
                  <span
                    className={cn(
                      'ml-auto shrink-0 rounded-full px-2 py-px text-[11px] font-semibold',
                      sourceTone(source.kind),
                    )}
                  >
                    {source.kind}
                  </span>
                </li>
              ))}
            </ol>
          </Panel>
        </div>
      </div>
      <figcaption className="text-muted-foreground mt-3 text-center text-[12px]">
        Example data for illustration.
      </figcaption>
    </figure>
  )
}

interface PanelProps {
  title: string
  children: ReactNode
}

function Panel({ title, children }: PanelProps): React.JSX.Element {
  return (
    <div className="rounded-xl bg-white p-4 shadow-xs sm:p-5">
      <p className="text-primary-ink mb-3 text-[11px] font-semibold tracking-[0.14em] uppercase">
        {title}
      </p>
      {children}
    </div>
  )
}
