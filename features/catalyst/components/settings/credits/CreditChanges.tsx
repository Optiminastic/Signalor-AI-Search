import Link from 'next/link'

import type { CreditEntry } from '@/lib/api/credits'
import { formatShortDate } from '@/lib/format'

import { TABLE, TD, TEXT_LINK, TH } from '../shared/settings-styles'
import { SettingsCard } from '../shared/SettingsCard'

import { creditSource, creditStory } from './credit-source'

function Delta({ value }: { value: number }): JSX.Element {
  const sign = value > 0 ? '+' : '−'
  const tone = value > 0 ? 'text-[#17784c] dark:text-[#5fd39c]' : 'text-[var(--cat-ink)]'
  return (
    <span className={`font-semibold ${tone}`}>
      {value === 0 ? '0' : `${sign}${Math.abs(value).toLocaleString('en-US')}`}
    </span>
  )
}

function ChangeRow({ entry }: { entry: CreditEntry }): JSX.Element {
  const source = creditSource(entry)
  const story = creditStory(entry)
  return (
    <tr>
      <td className={`${TD} whitespace-nowrap`}>{formatShortDate(entry.created_at)}</td>
      <td className={`${TD} w-full`}>
        <span className="block font-medium">{entry.kind_label}</span>
        {story && (
          <span className="block text-[12px] break-words text-[var(--cat-ink-3)]">{story}</span>
        )}
      </td>
      <td className={`${TD} text-right whitespace-nowrap tabular-nums`}>
        <Delta value={entry.delta} />
      </td>
      <td className={`${TD} hidden text-right tabular-nums @sm:table-cell`}>
        {entry.balance_after.toLocaleString('en-US')}
      </td>
      <td className={`${TD} text-right`}>
        {source && (
          <Link href={source.href} className={TEXT_LINK}>
            {source.label}
          </Link>
        )}
      </td>
    </tr>
  )
}

/** Every change to the wallet, linked to the order or payment that caused it. */
export function CreditChanges({ history }: { history: CreditEntry[] }): JSX.Element | null {
  if (history.length === 0) return null
  return (
    <SettingsCard
      title="Every credit change"
      note={history.length >= 50 ? 'Your last 50 changes' : 'With the order or payment behind it'}
      flush
    >
      <table className={TABLE}>
        <thead>
          <tr>
            <th className={TH}>Date</th>
            <th className={TH}>What happened</th>
            <th className={`${TH} text-right`}>Change</th>
            <th className={`${TH} hidden text-right @sm:table-cell`}>Balance</th>
            <th className={TH} aria-label="Source" />
          </tr>
        </thead>
        <tbody>
          {history.map(e => (
            <ChangeRow key={e.id} entry={e} />
          ))}
        </tbody>
      </table>
    </SettingsCard>
  )
}
