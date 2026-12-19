import type { TrackerEngine, TrackerStat } from '@/features/site/lib/ai-visibility-trackers'
import { boldRuns } from '@/features/site/lib/ai-visibility-trackers'
import { cn } from '@/features/site/lib/utils'

interface TrackerExampleCardProps {
  example: TrackerEngine['example']
}

const TONE: Record<NonNullable<TrackerStat['tone']>, string> = {
  good: 'bg-success/10 text-success',
  bad: 'bg-primary/10 text-primary-ink',
  neutral: 'bg-muted text-foreground',
}

/** Mock tracked-prompt result: the answer, the brand's standing and the sources. */
export function TrackerExampleCard({ example }: TrackerExampleCardProps): React.JSX.Element {
  return (
    <figure className="ring-border rounded-xl bg-white p-5 shadow-sm ring-1 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <span className="text-muted-foreground text-[11px] font-semibold tracking-[0.14em] uppercase">
          {example.label}
        </span>
        <span className="text-muted-foreground/80 text-[11px]">Example</span>
      </div>
      <p className="text-foreground mt-3 text-[17px] leading-snug font-semibold">
        {example.prompt}
      </p>
      <p className="bg-muted/50 text-foreground/85 mt-3 rounded-lg px-3.5 py-3 text-[13px] leading-relaxed">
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
      <p className="text-muted-foreground mt-2.5 text-[12px] leading-relaxed">{example.note}</p>
      <div className="border-border mt-4 grid gap-4 border-t pt-4">
        <StatList title={example.statsTitle} stats={example.stats} />
        <SourceList title={example.sourcesTitle} sources={example.sources} />
      </div>
      <figcaption className="text-muted-foreground/80 mt-4 text-[11px]">
        Example data for illustration.
      </figcaption>
    </figure>
  )
}

interface StatListProps {
  title: string
  stats: TrackerStat[]
}

function StatList({ title, stats }: StatListProps): React.JSX.Element {
  return (
    <div>
      <p className="text-foreground text-[12px] font-semibold">{title}</p>
      <dl className="mt-2 space-y-1.5">
        {stats.map(stat => (
          <div key={stat.label} className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground text-[12px]">{stat.label}</dt>
            <dd
              className={cn(
                'rounded-full px-2 py-px text-[11px] font-semibold whitespace-nowrap',
                TONE[stat.tone ?? 'neutral'],
              )}
            >
              {stat.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

interface SourceListProps {
  title: string
  sources: TrackerEngine['example']['sources']
}

function SourceList({ title, sources }: SourceListProps): React.JSX.Element {
  return (
    <div>
      <p className="text-foreground text-[12px] font-semibold">{title}</p>
      <ol className="mt-2 space-y-1.5">
        {sources.map((source, index) => (
          <li key={source.domain} className="flex items-center gap-2 text-[12px]">
            <span className="text-muted-foreground w-4 shrink-0 text-right tabular-nums">
              {index + 1}
            </span>
            <span className="text-foreground min-w-0 font-mono text-[11.5px] break-all">
              {source.domain}
            </span>
            <span className="text-muted-foreground ml-auto shrink-0 text-[11px]">
              {source.kind}
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}
