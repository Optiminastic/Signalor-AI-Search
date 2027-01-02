import { Draw } from '@/features/catalyst/components/Draw'
import { formatShortDate } from '@/lib/format'

import type { DailyBar, DailyChart } from './daily-chart'

/** A date label under every seventh day, counted back from today. */
const LABEL_EVERY = 7

const plain = (value: number): string => value.toLocaleString('en-US')

interface Wording {
  /** What is counted, after the number: "AI answers". */
  unit: string
  format: (value: number) => string
}

interface TooltipProps extends Wording {
  bar: DailyBar
  side: string
}

function Tooltip({ bar, side, unit, format }: TooltipProps): JSX.Element {
  return (
    <div
      className={`pointer-events-none absolute bottom-full z-10 mb-1 hidden w-max max-w-[220px] rounded-lg border border-[var(--cat-card-border)] bg-[var(--cat-card)] px-3 py-2 text-[12px] shadow-lg group-hover:block group-focus-visible:block ${side}`}
    >
      <p className="font-medium text-[var(--cat-ink)]">
        {formatShortDate(bar.date)}: {format(bar.total)} {unit}
      </p>
      {bar.parts.map(p => (
        <p key={p.series.key} className="flex items-center gap-1.5 text-[var(--cat-ink-2)]">
          <span className="size-2 shrink-0 rounded-[2px]" style={{ background: p.series.color }} />
          <span className="truncate">{p.series.name}</span>
          <span className="ml-auto pl-3 tabular-nums">{format(p.value)}</span>
        </p>
      ))}
    </div>
  )
}

interface DayProps extends Wording {
  bar: DailyBar
  max: number
  /** Which side the tooltip hangs from, so it never leaves the card. */
  side: string
}

function Day({ bar, max, side, unit, format }: DayProps): JSX.Element {
  if (bar.total === 0) return <div className="flex-1" />
  return (
    <div
      className="group relative flex h-full flex-1 flex-col justify-end outline-none"
      tabIndex={0}
      role="img"
      aria-label={`${formatShortDate(bar.date)}: ${format(bar.total)} ${unit}`}
    >
      <div
        className="cat-grow relative flex flex-col-reverse gap-px"
        style={{ height: `${(bar.total / max) * 100}%` }}
      >
        <Tooltip bar={bar} side={side} unit={unit} format={format} />
        {bar.parts.map(p => (
          <span
            key={p.series.key}
            className="w-full rounded-[2px] group-hover:opacity-85"
            style={{ background: p.series.color, flexGrow: p.value }}
          />
        ))}
      </div>
    </div>
  )
}

/** Today's label sits at the right edge, so the one before it only fits on wider cards. */
function labelPlace(daysAgo: number): string {
  if (daysAgo === 0) return 'right-0'
  return daysAgo === LABEL_EVERY ? 'left-0 hidden @md:block' : 'left-0'
}

function DayLabels({ bars }: { bars: DailyBar[] }): JSX.Element {
  const last = bars.length - 1
  return (
    <>
      {bars.map((bar, i) => (
        <span key={bar.date} className="relative h-4 flex-1">
          {(last - i) % LABEL_EVERY === 0 && (
            <span className={`absolute whitespace-nowrap ${labelPlace(last - i)}`}>
              {formatShortDate(bar.date)}
            </span>
          )}
        </span>
      ))}
    </>
  )
}

interface DailyBarsProps {
  /** Tells this chart's drawing-in apart from others on the page. */
  name: string
  data: DailyChart
  unit: string
  format?: (value: number) => string
}

/** Stacked bars for the window's days, sized by the card. */
export function DailyBars({ name, data, unit, format = plain }: DailyBarsProps): JSX.Element {
  const last = data.bars.length - 1
  return (
    <Draw
      name={name}
      className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-2 text-[11px] text-[var(--cat-ink-3)] tabular-nums"
    >
      <div className="flex h-[160px] flex-col justify-between text-right leading-none">
        {[data.max, data.max / 2, 0].map(v => (
          <span key={v}>{format(v)}</span>
        ))}
      </div>
      <div className="relative my-[5px] h-[150px]">
        {['top-0', 'top-1/2', 'top-full'].map(y => (
          <div
            key={y}
            className={`absolute inset-x-0 border-t border-[var(--cat-border-soft)] ${y}`}
          />
        ))}
        <div className="relative flex h-full gap-[2px] @lg:gap-1">
          {data.bars.map((bar, i) => (
            <Day
              key={bar.date}
              bar={bar}
              max={data.max}
              unit={unit}
              format={format}
              side={i > last / 2 ? 'right-0' : 'left-0'}
            />
          ))}
        </div>
      </div>
      <span />
      <div className="mt-1.5 flex">
        <DayLabels bars={data.bars} />
      </div>
    </Draw>
  )
}
