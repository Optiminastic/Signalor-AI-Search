import { EngineLogo } from '@/features/catalyst/components/EngineLogo'
import { shortDate } from '@/features/catalyst/components/prompt-tracker/detail/overview/trend-chart-geometry'
import { BrandChip } from '@/features/catalyst/components/prompt-tracker/detail/performance/BrandChip'
import { DaySquares } from '@/features/catalyst/components/prompt-tracker/detail/performance/DaySquares'
import {
  PerformanceCard,
  type InfoEntry,
} from '@/features/catalyst/components/prompt-tracker/detail/performance/PerformanceCard'
import type { TrackedBrand } from '@/features/catalyst/prompt-answer-brands'
import type { DayAnswer, EngineRow } from '@/features/catalyst/prompt-performance'
import { brandColor } from '@/features/catalyst/prompt-trend'

const CITED_COLOR = '#1f9d61'
/** Squares that fit beside the count; the counts still cover every day. */
const MAX_SQUARES = 6
const MAX_TIES = 2

const INFO: InfoEntry[] = [
  { term: 'Mentioned you', text: 'The AI engine names your brand in its response.' },
  { term: 'Cited your site', text: 'The response uses a page on your website as a source.' },
  {
    term: 'Avg. position',
    text: 'Where you come among the options the response suggests. #1 is first. Responses without a position are left out.',
  },
  {
    term: 'Named first most often',
    text: 'The tracked brand whose name appears first in most of this engine’s responses.',
  },
  {
    term: 'Where this comes from',
    text: 'The same responses as the Overview tab: each engine’s latest response per day.',
  },
]

function First({ row, brands }: { row: EngineRow; brands: TrackedBrand[] }): JSX.Element {
  const [top] = row.first
  if (!top) return <span className="text-[var(--cat-ink-3)]">No tracked brand</span>
  const more = row.first.length - MAX_TIES
  return (
    <span className="flex flex-wrap items-center gap-1.5">
      {row.first.slice(0, MAX_TIES).map(({ brand }) => (
        <BrandChip
          key={brand}
          name={brands[brand]?.name ?? ''}
          color={brandColor(brand)}
          isBrand={Boolean(brands[brand]?.isBrand)}
        />
      ))}
      <span className="whitespace-nowrap text-[var(--cat-ink-3)] tabular-nums">
        {more > 0 && `+${more} · `}
        {row.first.length > 1 ? `${top.answers} each` : `${top.answers} of ${row.answers}`}
      </span>
    </span>
  )
}

const CELL = 'py-3 pr-4 align-middle'

function Row({ row, brands }: { row: EngineRow; brands: TrackedBrand[] }): JSX.Element {
  const days = row.days.slice(-MAX_SQUARES)
  const count = (n: number): string => `${n} of ${row.answers}`
  return (
    <tr className="border-t border-[var(--cat-border)] text-[var(--cat-ink)]">
      <th scope="row" className={`${CELL} text-left font-medium whitespace-nowrap`}>
        <span className="flex items-center gap-2">
          <EngineLogo name={row.label} size={16} />
          {row.label}
        </span>
      </th>
      <td className={CELL}>
        <span className="flex items-center gap-2 whitespace-nowrap tabular-nums">
          <DaySquares days={days} color={brandColor(0)} isYes={r => r.mentioned} />
          {count(row.mentioned)}
        </span>
      </td>
      <td className={CELL}>
        <span className="flex items-center gap-2 whitespace-nowrap tabular-nums">
          <DaySquares days={days} color={CITED_COLOR} isYes={r => r.brandCited} />
          {count(row.cited)}
        </span>
      </td>
      <td className={`${CELL} whitespace-nowrap tabular-nums`}>
        {row.avgPosition === null ? (
          <span className="text-[var(--cat-ink-3)]">
            {row.mentioned > 0 ? 'No position' : 'Not mentioned'}
          </span>
        ) : (
          `#${row.avgPosition}`
        )}
      </td>
      <td className="py-3 align-middle">
        <First row={row} brands={brands} />
      </td>
    </tr>
  )
}

function legend(days: DayAnswer[]): string {
  if (days.length < 2) return 'After the next run, squares here show each day.'
  const shown = days.slice(-MAX_SQUARES)
  const dates = shown.map(d => shortDate(d.time)).join(', ')
  const which = days.length > shown.length ? `the last ${shown.length} days` : 'oldest first'
  return `Each square is one day (${which}): ${dates}. A coloured square means yes.`
}

const HEADS = [
  'AI engine',
  'Mentioned you',
  'Cited your site',
  'Avg. position',
  'Named first most often',
]

/** How each AI engine treats you on this prompt. */
export function EngineTable({
  rows,
  brands,
}: {
  rows: EngineRow[]
  brands: TrackedBrand[]
}): JSX.Element {
  return (
    <PerformanceCard
      title="How often each AI engine mentions you"
      note="Counted over all of each engine’s responses in this date range."
      info={INFO}
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] border-collapse text-[12.5px]">
          <thead>
            <tr className="text-left text-[12px] text-[var(--cat-ink-3)]">
              {HEADS.map(head => (
                <th key={head} scope="col" className="pr-4 pb-2 font-normal whitespace-nowrap">
                  {head}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(row => (
              <Row key={row.engine} row={row} brands={brands} />
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-auto border-t border-[var(--cat-border)] pt-3 text-[12px] text-[var(--cat-ink-3)]">
        {legend(rows[0]?.days ?? [])}
      </p>
    </PerformanceCard>
  )
}
