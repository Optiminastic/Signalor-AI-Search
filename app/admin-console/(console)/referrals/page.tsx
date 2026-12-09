import Link from 'next/link'
import type { ReactNode } from 'react'

import {
  Card,
  CardHead,
  Empty,
  PageHeader,
  Pill,
  Stat,
  StatStrip,
  TableCard,
  statusTone,
  td,
  tdNum,
  th,
  thNum,
  tr,
} from '@/features/admin/components/ui'
import { ConfirmAction } from '@/features/admin/components/ConfirmAction'
import { recordPayoutAction } from '@/features/admin/lib/actions'
import { api } from '@/features/admin/lib/api'
import {
  fmtDate,
  fmtMoneyList,
  fmtRelative,
  titleCase,
  userHref,
} from '@/features/admin/lib/format'
import type { ReferralsData } from '@/features/admin/lib/types'

export const metadata = { title: 'Referrals & partners' }

export default async function ReferralsPage(): Promise<ReactNode> {
  const { referrals: r, partners: p } = await api<ReferralsData>('/referrals/')
  const ref = r.referrals
  return (
    <div className="cat-rise space-y-5">
      <PageHeader
        title="Referrals & partners"
        sub="Customer referral codes and the partner programme. Bank and payout details are never shown here."
      />
      <StatStrip>
        <Stat
          label="Referrals"
          value={ref.total}
          sub={`${ref.last_30d} in the last 30 days · ${r.codes} codes issued`}
        />
        <Stat
          label="Referral conversion"
          value={ref.conversion_pct === null ? '–' : `${ref.conversion_pct}%`}
          sub={`${ref.paid} paid · ${ref.pending} pending · ${ref.cancelled} cancelled`}
        />
        <Stat
          label="Partner commission owed"
          value={fmtMoneyList(p.owed)}
          sub={
            p.oldest_pending_at
              ? `Oldest unpaid since ${fmtDate(p.oldest_pending_at)}`
              : 'Nothing unpaid'
          }
        />
        <Stat
          label="Paid to partners"
          value={fmtMoneyList(p.paid_out)}
          sub={`${p.active} active of ${p.total} partner${p.total === 1 ? '' : 's'}`}
        />
      </StatStrip>

      <Card className="!p-0">
        <div className="px-3 pt-3">
          <CardHead title="Payouts due" action="Commissions past the 30-day refund window" />
        </div>
        {p.payouts_due.length === 0 ? (
          <div className="px-3 pb-3">
            <Empty>Nothing is due yet. Commissions unlock 30 days after the customer paid.</Empty>
          </div>
        ) : (
          <TableCard minWidth="min-w-[560px]" flush>
            <thead>
              <tr>
                <th className={th}>Partner</th>
                <th className={th}>Method</th>
                <th className={thNum}>Commissions</th>
                <th className={thNum}>Amount</th>
                <th className={th}>
                  <span className="sr-only">Action</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {p.payouts_due.map(d => {
                const total = fmtMoneyList([{ currency: d.currency, amount: d.amount }])
                const inputId = `ref-${d.code}-${d.currency}`
                return (
                  <tr key={inputId} className={tr}>
                    <td className={td}>
                      <div className="font-medium">{d.name || d.code}</div>
                      <div className="text-ink-3 font-mono text-[12px]">{d.code}</div>
                    </td>
                    <td className={`${td} text-ink-2`}>{titleCase(d.method)}</td>
                    <td className={tdNum}>{d.commissions}</td>
                    <td className={tdNum}>{total}</td>
                    <td className={`${td} text-right`}>
                      <ConfirmAction
                        trigger="Record payout"
                        title="Record this payout?"
                        label={`Record payout to ${d.name || d.code}`}
                        consequence={`Marks ${d.commissions} commission(s) as paid, ${total} in total. Send the money first (${titleCase(d.method)}); this records it and sends nothing.`}
                        confirmLabel="Record payout"
                        action={recordPayoutAction.bind(null, d.code, d.currency)}
                        fields={
                          <div className="flex flex-col gap-1">
                            <label htmlFor={inputId} className="text-ink text-[13px]">
                              Transfer reference
                            </label>
                            <input
                              id={inputId}
                              name="reference"
                              required
                              minLength={3}
                              maxLength={255}
                              autoFocus
                              placeholder="Bank, Wise or PayPal transaction id"
                              className="field"
                            />
                          </div>
                        }
                      />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </TableCard>
        )}
      </Card>

      <Card className="!p-0">
        <div className="px-3 pt-3">
          <CardHead title="Partners" action="Most owed first" />
        </div>
        {p.rows.length === 0 ? (
          <div className="px-3 pb-3">
            <Empty>No partners yet.</Empty>
          </div>
        ) : (
          <TableCard minWidth="min-w-[860px]" flush>
            <thead>
              <tr>
                <th className={th}>Partner</th>
                <th className={th}>Status</th>
                <th className={thNum}>Commission</th>
                <th className={thNum}>Live attributions</th>
                <th className={thNum}>Paying referrals</th>
                <th className={thNum}>Owed</th>
                <th className={th}>Last payout</th>
              </tr>
            </thead>
            <tbody>
              {p.rows.map(row => (
                <tr key={row.email} className={tr}>
                  <td className={`${td} max-w-[260px]`}>
                    <div className="truncate font-medium">{row.name || row.email}</div>
                    <div className="text-ink-3 truncate text-[12px]">
                      {row.name ? `${row.email} · ` : ''}code {row.code}
                    </div>
                  </td>
                  <td className={td}>
                    <Pill
                      tone={
                        row.status === 'active' ? 'good' : row.status === 'paused' ? 'warn' : 'bad'
                      }
                    >
                      {titleCase(row.status)}
                    </Pill>
                  </td>
                  <td className={tdNum}>{row.commission_percent}%</td>
                  <td className={tdNum}>{row.active_attributions}</td>
                  <td className={tdNum}>{row.paying_referrals}</td>
                  <td className={`${tdNum} font-semibold`}>{fmtMoneyList(row.owed)}</td>
                  <td className={`${td} text-ink-2 whitespace-nowrap`}>
                    {row.last_payout_at ? fmtDate(row.last_payout_at) : 'Never'}
                  </td>
                </tr>
              ))}
            </tbody>
          </TableCard>
        )}
      </Card>

      <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
        <Card className="!p-0">
          <div className="px-3 pt-3">
            <CardHead
              title="Top referrers"
              action={`${r.rewards.pending} rewards pending · ${r.rewards.applied} applied`}
            />
          </div>
          {r.top_referrers.length === 0 ? (
            <div className="px-3 pb-3">
              <Empty>No customer referrals yet.</Empty>
            </div>
          ) : (
            <TableCard minWidth="min-w-[420px]" flush>
              <thead>
                <tr>
                  <th className={th}>Customer</th>
                  <th className={thNum}>Referred</th>
                  <th className={thNum}>Paid</th>
                </tr>
              </thead>
              <tbody>
                {r.top_referrers.map(t => (
                  <tr key={t.referrer_email} className={tr}>
                    <td className={`${td} max-w-[280px]`}>
                      <Link
                        href={userHref(t.referrer_email)}
                        className="block truncate font-medium hover:underline"
                      >
                        {t.referrer_email}
                      </Link>
                    </td>
                    <td className={tdNum}>{t.total}</td>
                    <td className={tdNum}>{t.paid}</td>
                  </tr>
                ))}
              </tbody>
            </TableCard>
          )}
          {r.rewards.stuck_refunds ? (
            <p className="text-warning px-3 pb-3 text-[12px]">
              {r.rewards.stuck_refunds} reward(s) have failed refund attempts and are still pending.
            </p>
          ) : null}
        </Card>
        <Card className="!p-0">
          <div className="px-3 pt-3">
            <CardHead title="Recent referrals" action="Newest first" />
          </div>
          {r.recent.length === 0 ? (
            <div className="px-3 pb-3">
              <Empty>No referrals yet.</Empty>
            </div>
          ) : (
            <TableCard minWidth="min-w-[480px]" flush>
              <thead>
                <tr>
                  <th className={th}>Referred</th>
                  <th className={th}>By</th>
                  <th className={th}>Status</th>
                  <th className={th}>When</th>
                </tr>
              </thead>
              <tbody>
                {r.recent.map(x => (
                  <tr key={x.referee_email} className={tr}>
                    <td className={`${td} max-w-[200px]`}>
                      <Link
                        href={userHref(x.referee_email)}
                        className="block truncate hover:underline"
                      >
                        {x.referee_email}
                      </Link>
                    </td>
                    <td className={`${td} text-ink-2 max-w-[200px] truncate`}>
                      {x.referrer_email}
                    </td>
                    <td className={td}>
                      <Pill tone={statusTone(x.status)}>{titleCase(x.status)}</Pill>
                    </td>
                    <td className={`${td} text-ink-2 whitespace-nowrap`}>
                      {fmtRelative(x.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </TableCard>
          )}
        </Card>
      </div>
    </div>
  )
}
