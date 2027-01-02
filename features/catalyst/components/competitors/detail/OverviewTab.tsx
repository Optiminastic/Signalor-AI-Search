import { versusRows, type Versus } from '@/features/catalyst/competitor-analysis'
import { DetailCard } from '@/features/catalyst/components/competitors/detail/DetailCard'
import { PositioningMap } from '@/features/catalyst/components/competitors/detail/PositioningMap'
import { Sparkline } from '@/features/catalyst/components/competitors/detail/Sparkline'
import { StatStrip } from '@/features/catalyst/components/competitors/detail/StatStrip'
import type { CompareTabBody } from '@/features/catalyst/components/competitors/detail/tab-props'
import { VersusValue } from '@/features/catalyst/components/competitors/detail/VersusValue'
import { VisibilityChart } from '@/features/catalyst/components/competitors/detail/VisibilityChart'
import { LINK } from '@/features/catalyst/components/prompt-tracker/detail/performance/link-class'

function verdictColor(ahead: boolean | null): string {
  if (ahead === null) return 'text-[var(--cat-ink-2)]'
  return ahead ? 'text-[#17784c] dark:text-[#5fd39b]' : 'text-[#b3261e] dark:text-[#ff9a90]'
}

function Stat({ row, name }: { row: Versus; name: string }): JSX.Element {
  return (
    <>
      <p title={row.help} className="text-[12.5px] text-[var(--cat-ink-2)]">
        {row.label}
      </p>
      <div className="mt-2">
        <VersusValue you={row.you} rival={row.rival} name={name} />
      </div>
      <div className="mt-2 flex items-end justify-between gap-2">
        <span className={`text-[12.5px] font-medium ${verdictColor(row.ahead)}`}>
          {row.verdict}
        </span>
        <Sparkline {...row.trend} />
      </div>
    </>
  )
}

function VisibilityCard({ data, onRead }: Pick<CompareTabBody, 'data' | 'onRead'>): JSX.Element {
  const { rival } = data
  const named = [
    { label: 'you', title: 'Responses that name you', answers: data.answers.filter(a => a.you) },
    {
      label: rival.name,
      title: `Responses that name ${rival.name}`,
      answers: data.answers.filter(a => a.rival),
    },
  ].filter(n => n.answers.length > 0)
  return (
    <DetailCard title="AI visibility" note="Share of responses that name each brand">
      <VisibilityChart data={data} />
      <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
        {named.map(({ label, title, answers }) => (
          <button key={label} type="button" className={LINK} onClick={() => onRead(title, answers)}>
            Read the {answers.length} that name {label}
          </button>
        ))}
      </p>
    </DetailCard>
  )
}

/** Who is ahead, and by how much. */
export function OverviewTab({ data, onRead }: CompareTabBody): JSX.Element {
  const { name } = data.rival
  return (
    <>
      <StatStrip
        items={versusRows(data).map(row => ({
          key: row.key,
          content: <Stat row={row} name={name} />,
        }))}
      />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3 @4xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <VisibilityCard data={data} onRead={onRead} />
        <DetailCard title="Competitive positioning" note="Bubble size is share of voice">
          <PositioningMap data={data} />
        </DetailCard>
      </div>
    </>
  )
}
