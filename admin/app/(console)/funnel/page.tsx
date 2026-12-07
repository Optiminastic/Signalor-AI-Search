import Link from 'next/link'
import type { ReactNode } from 'react'

import { Card, CardHead, Empty, Notice, PageHeader, TableCard, td, tdNum, th, thNum, tr } from '@/components/ui'
import { pickWindow, WindowTabs } from '@/components/WindowTabs'
import { api } from '@/lib/api'
import { fmtDate, fmtRelative, userHref } from '@/lib/format'
import type { Funnel } from '@/lib/types'

export const metadata = { title: 'Funnel' }

const WINDOWS = [7, 30, 90]

function duration(hours: number | null): string {
  if (hours === null) return '–'
  if (hours < 1) return `${Math.round(hours * 60)} min`
  if (hours < 48) return `${hours.toFixed(hours < 10 ? 1 : 0)} h`
  return `${Math.round(hours / 24)} days`
}

function Steps({ data }: { data: Funnel }): ReactNode {
  const top = Math.max(1, data.steps[0]?.count ?? 0)
  return (
    <ol className="space-y-2.5">
      {data.steps.map((s, i) => (
        <li key={s.key}>
          <div className="mb-1 flex items-baseline justify-between gap-3 text-[13px]">
            <span className="text-ink">
              <span className="mr-2 text-ink-3 tabular-nums">{i + 1}</span>
              {s.label}
            </span>
            <span className="tabular-nums">
              <span className="font-semibold">{s.count}</span>
              {s.pct_of_previous !== null ? (
                <span className="ml-2 text-[12px] text-ink-3">{s.pct_of_previous}% of previous step</span>
              ) : null}
            </span>
          </div>
          <div className="h-2.5 rounded-sm bg-track" role="presentation">
            <div className="h-full rounded-sm bg-primary" style={{ width: `${(s.count / top) * 100}%` }} />
          </div>
        </li>
      ))}
    </ol>
  )
}

function pct(n: number, of: number): string {
  return of > 0 ? `${Math.round((n / of) * 100)}%` : '–'
}

export default async function FunnelPage({ searchParams }: { searchParams: Promise<{ days?: string }> }): Promise<ReactNode> {
  const days = pickWindow((await searchParams).days, WINDOWS, 30)
  const data = await api<Funnel>('/funnel/', { query: { days } })
  const signups = data.steps[0]?.count ?? 0
  const paid = data.steps[data.steps.length - 1]?.count ?? 0
  return (
    <div className="cat-rise space-y-5">
      <PageHeader
        title="Funnel"
        sub={`How far people who signed up in the last ${days} days have got. Internal accounts excluded.`}
        actions={<WindowTabs basePath="/funnel" param="days" current={days} label="Sign-up window" options={WINDOWS.map((d) => ({ value: d, label: `${d}d` }))} />}
      />
      {!data.directory_connected ? (
        <Notice>
          Sign-in data is not connected, so this only counts people who already did something in the product. Real conversion is lower,
          and time-to-step is unreliable until <code className="font-mono text-[12px]">AUTH_DIRECTORY_DATABASE_URL</code> is set.
        </Notice>
      ) : null}

      <div className="grid grid-cols-1 gap-3 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Card>
          <CardHead title="Sign-up to paid" action={`${pct(paid, signups)} converted`} />
          {signups === 0 ? <Empty>No sign-ups in this window.</Empty> : <Steps data={data} />}
        </Card>
        <Card>
          <CardHead title="Typical time from sign-up" action="Median" />
          <table className="w-full text-[13px]">
            <thead>
              <tr className="text-[11px] text-ink-3 uppercase">
                <th className="py-1 text-left font-medium"><span className="sr-only">Step</span></th>
                <th className="py-1 text-right font-medium">Recorded</th>
                <th className="py-1 text-right font-medium">Estimated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {([
                ['To first brand', 'to_brand'],
                ['To first analysis', 'to_first_analysis'],
                ['To first payment', 'to_paid'],
              ] as const).map(([label, key]) => (
                <tr key={key}>
                  <th scope="row" className="py-2 text-left font-normal text-ink-2">{label}</th>
                  <td className="py-2 text-right font-semibold tabular-nums">{duration(data.median_hours[key])}</td>
                  <td className="py-2 text-right tabular-nums text-ink-2">{duration(data.median_hours_estimated[key])}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-[12px] text-ink-3">
            Recorded: {data.timing_sample.recorded} people with a sign-in record. Estimated: {data.timing_sample.estimated} without one, timed from their first backend login. Kept apart because the estimate can start late.
          </p>
        </Card>
      </div>

      <Card className="!p-0">
        <div className="px-3 pt-3"><CardHead title="Weekly sign-up cohorts" action="Progress to date, last 8 weeks" /></div>
        <TableCard minWidth="min-w-[640px]" flush>
          <thead>
            <tr>
              <th className={th}>Week of</th>
              <th className={thNum}>Signed up</th>
              <th className={thNum}>Added brand</th>
              <th className={thNum}>Started analysis</th>
              <th className={thNum}>Finished report</th>
              <th className={thNum}>Paid</th>
            </tr>
          </thead>
          <tbody>
            {data.weeks.map((w) => (
              <tr key={w.week_start} className={tr}>
                <td className={`${td} whitespace-nowrap`}>{fmtDate(w.week_start)}</td>
                <td className={tdNum}>{w.signups}</td>
                {(['brand', 'analysis', 'analysis_complete', 'paid'] as const).map((k) => (
                  <td key={k} className={tdNum}>
                    {w.signups ? (
                      <>
                        {w[k]}
                        <span className="ml-1.5 inline-block w-9 text-[12px] text-ink-3">{pct(w[k], w.signups)}</span>
                      </>
                    ) : (
                      <span className="text-ink-3">–</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </TableCard>
      </Card>

      <Card className="!p-0">
        <div className="px-3 pt-3"><CardHead title="Signed up but never analysed" action="2+ days ago, newest first" /></div>
        {data.stalled.length === 0 ? (
          <div className="px-3 pb-3"><Empty>Everyone in this window has started an analysis.</Empty></div>
        ) : (
          <TableCard minWidth="min-w-[480px]" flush>
            <thead><tr><th className={th}>Person</th><th className={th}>Got as far as</th><th className={th}>Signed up</th></tr></thead>
            <tbody>
              {data.stalled.map((s) => (
                <tr key={s.email} className={tr}>
                  <td className={`${td} max-w-[300px]`}><Link href={userHref(s.email)} className="block truncate font-medium hover:underline">{s.email}</Link></td>
                  <td className={`${td} text-ink-2`}>{s.stuck_at}</td>
                  <td className={`${td} whitespace-nowrap text-ink-2`}>{fmtRelative(s.signed_up_at)}</td>
                </tr>
              ))}
            </tbody>
          </TableCard>
        )}
      </Card>
    </div>
  )
}
