import { SectionCard } from '@/components/profile/section-card'
import { SectionEmpty } from '@/components/profile/section-state'
import type { CreditEntry } from '@/lib/api/credits'
import { formatDate } from '@/lib/format'

const TH =
  'px-5 py-2.5 text-left text-[11px] font-medium tracking-wide text-[var(--cat-ink-3)] uppercase'

function Delta({ value }: { value: number }): JSX.Element {
  let tone = 'text-[var(--cat-ink-3)]'
  if (value > 0) tone = 'text-[#047857]'
  else if (value < 0) tone = 'text-[var(--cat-ink)]'
  return (
    <span className={`font-semibold tabular-nums ${tone}`}>
      {value > 0 ? '+' : ''}
      {value.toLocaleString('en-US')}
    </span>
  )
}

function Row({ entry }: { entry: CreditEntry }): JSX.Element {
  return (
    <tr className="border-t border-[var(--cat-border-soft)]">
      <td className="px-5 py-3 whitespace-nowrap text-[var(--cat-ink-2)]">
        {formatDate(entry.created_at)}
      </td>
      <td className="px-5 py-3">
        <p className="font-medium text-[var(--cat-ink)]">{entry.kind_label}</p>
        {entry.note && <p className="text-[12px] text-[var(--cat-ink-3)]">{entry.note}</p>}
      </td>
      <td className="px-5 py-3 text-right">
        <Delta value={entry.delta} />
      </td>
      <td className="px-5 py-3 text-right text-[var(--cat-ink-2)] tabular-nums">
        {entry.balance_after.toLocaleString('en-US')}
      </td>
    </tr>
  )
}

/** Every change to the wallet: plan grants, order holds, refunds and staff adjustments. */
export function CreditHistory({ history }: { history: CreditEntry[] }): JSX.Element {
  if (history.length === 0) {
    return (
      <SectionCard title="History" description="Grants, orders and refunds.">
        <SectionEmpty message="No credit activity yet." />
      </SectionCard>
    )
  }
  return (
    <SectionCard title="History" description="Your last 50 credit changes." flush>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] text-[13px]">
          <thead>
            <tr>
              <th className={TH}>Date</th>
              <th className={TH}>What happened</th>
              <th className={`${TH} text-right`}>Change</th>
              <th className={`${TH} text-right`}>Balance</th>
            </tr>
          </thead>
          <tbody>
            {history.map(e => (
              <Row key={e.id} entry={e} />
            ))}
          </tbody>
        </table>
      </div>
    </SectionCard>
  )
}
