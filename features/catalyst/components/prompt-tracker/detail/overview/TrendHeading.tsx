import { shortDate } from '@/features/catalyst/components/prompt-tracker/detail/overview/trend-chart-geometry'
import type { TrendHeadline } from '@/features/catalyst/prompt-trend'

function Change({ change, since }: { change: number; since: number }): JSX.Element {
  const date = shortDate(since)
  if (change === 0) {
    return <span className="text-[12.5px] text-[var(--cat-ink-3)]">No change since {date}</span>
  }
  const up = change > 0
  return (
    <span
      className={`text-[12.5px] font-medium tabular-nums ${up ? 'text-[#1a7f50]' : 'text-[#c23329]'}`}
    >
      <span aria-hidden>{up ? '▲' : '▼'}</span>
      <span className="sr-only">{up ? 'Up' : 'Down'}</span> {Math.abs(change)} since {date}
    </span>
  )
}

interface TrendHeadingProps {
  title: string
  /** Words after the number for one and for many, e.g. "time named" and "times named". */
  noun: { one: string; many: string }
  headline: TrendHeadline | null
}

/** A chart's title, your number on the latest day, and how it moved. */
export function TrendHeading({ title, noun, headline }: TrendHeadingProps): JSX.Element {
  return (
    <header>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="text-[13px] font-semibold text-[var(--cat-ink)]">{title}</h3>
        {headline && headline.change !== null && headline.sinceTime !== null && (
          <Change change={headline.change} since={headline.sinceTime} />
        )}
      </div>
      {headline && (
        <p className="mt-1 flex flex-wrap items-baseline gap-x-2.5 text-[12.5px] text-[var(--cat-ink-3)]">
          <b className="text-[24px] leading-9 font-semibold text-[var(--cat-ink)] tabular-nums">
            {headline.count}
          </b>
          {headline.count === 1 ? noun.one : noun.many} on {shortDate(headline.time)}, in{' '}
          {headline.inAnswers} of {headline.answers} responses
        </p>
      )}
    </header>
  )
}
