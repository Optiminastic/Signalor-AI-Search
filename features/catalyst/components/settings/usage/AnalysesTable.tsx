'use client'

import Link from 'next/link'
import { useState } from 'react'

import { SkeletonTable } from '@/features/catalyst/components/skeletons/SkeletonTable'
import { useUsageDetail } from '@/hooks/useAccountSettings'
import type { UsageDetail, UsageRun } from '@/lib/api/account-settings'
import { formatShortDate } from '@/lib/format'

import { BrandName } from '../shared/BrandName'
import { countOf } from '../shared/settings-dates'
import { TABLE, TD, TEXT_LINK, TH } from '../shared/settings-styles'
import { SettingsCard } from '../shared/SettingsCard'
import { SettingsState } from '../shared/SettingsState'
import { StatusChip, type ChipTone } from '../shared/StatusChip'

const FIRST = 6

function statusOf(status: string): { text: string; tone: ChipTone } {
  if (status === 'complete') return { text: 'Finished', tone: 'good' }
  return status === 'failed' ? { text: 'Failed', tone: 'bad' } : { text: 'Running', tone: 'warn' }
}

type Brand = UsageDetail['brands'][number]

function RunRow({ run, brand }: { run: UsageRun; brand: Brand | undefined }): JSX.Element {
  const status = statusOf(run.status)
  return (
    <tr>
      <td className={`${TD} whitespace-nowrap`}>{formatShortDate(run.created_at)}</td>
      <td className={`${TD} w-full max-w-0`}>
        <BrandName name={run.brand_name} domain={brand?.domain ?? ''} />
      </td>
      <td className={`${TD} hidden @md:table-cell`}>
        <StatusChip tone={status.tone}>{status.text}</StatusChip>
      </td>
      <td className={`${TD} text-right tabular-nums`}>{run.answers.toLocaleString('en-US')}</td>
      <td className={`${TD} text-right`}>
        {brand && (
          <Link href={`/dashboard/${brand.slug}/prompt-tracker`} className={TEXT_LINK}>
            See answers
          </Link>
        )}
      </td>
    </tr>
  )
}

function RunsTable({ detail, limit }: { detail: UsageDetail; limit: number }): JSX.Element {
  return (
    <table className={TABLE}>
      <thead>
        <tr>
          <th className={TH}>Date</th>
          <th className={TH}>Brand</th>
          <th className={`${TH} hidden @md:table-cell`}>Status</th>
          <th className={`${TH} text-right whitespace-nowrap`}>AI answers</th>
          <th className={TH} aria-label="Open" />
        </tr>
      </thead>
      <tbody>
        {detail.runs.slice(0, limit).map(run => (
          <RunRow key={run.slug} run={run} brand={detail.brands.find(b => b.id === run.brand_id)} />
        ))}
      </tbody>
    </table>
  )
}

/** Every analysis that counted towards the plan, with the answers it collected. */
export function AnalysesTable(): JSX.Element {
  const { data, isError } = useUsageDetail()
  const [all, setAll] = useState(false)
  const count = data?.runs.length ?? 0
  return (
    <SettingsCard
      title="The analyses behind your usage"
      note={
        data
          ? `${countOf(count, 'analysis', 'analyses')} counted in the last ${data.window_days} days`
          : undefined
      }
      flush
      action={
        count > FIRST ? (
          <button type="button" className={TEXT_LINK} onClick={() => setAll(open => !open)}>
            {all ? 'Show fewer' : `See all ${count}`}
          </button>
        ) : undefined
      }
    >
      <SettingsState
        what="analyses"
        skeleton={<SkeletonTable rows={5} columns={['w-24', 'w-16', 'w-14']} />}
        isError={isError}
        ready={Boolean(data)}
      >
        {data && count > 0 && <RunsTable detail={data} limit={all ? count : FIRST} />}
        {count === 0 && (
          <p className="px-5 pb-4 text-[13px] text-[var(--cat-ink-3)]">
            No analyses in this period.
          </p>
        )}
      </SettingsState>
    </SettingsCard>
  )
}
