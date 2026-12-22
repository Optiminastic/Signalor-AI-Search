import Link from 'next/link'
import type { ReactNode } from 'react'

import {
  Card,
  CardHead,
  Empty,
  Pill,
  statusTone,
  td,
  tdNum,
  th,
  thNum,
  tr,
} from '@/features/admin/components/ui'
import { fmtDateTime, fmtUsd, titleCase, userHref } from '@/features/admin/lib/format'
import type { CreditHistory as History } from '@/features/admin/lib/types'

export function CreditHistory({ email, history }: { email: string; history: History }): ReactNode {
  const base = userHref(email)
  return (
    <Card>
      <CardHead title="Credit history" action="What used each allowance, newest first" />
      {history.results.length === 0 ? (
        <Empty>Nothing has used this account&apos;s allowance yet.</Empty>
      ) : (
        <div className="-mx-3 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse">
            <thead>
              <tr>
                <th className={th}>When</th>
                <th className={th}>Activity</th>
                <th className={th}>Brand</th>
                <th className={thNum}>Used</th>
                <th className={thNum}>AI cost</th>
              </tr>
            </thead>
            <tbody>
              {history.results.map((e, i) => (
                <tr key={`${e.at}-${e.kind}-${i}`} className={tr}>
                  <td className={`${td} text-ink-2 whitespace-nowrap`}>{fmtDateTime(e.at)}</td>
                  <td className={td}>
                    <span className="mr-1.5">{e.label}</span>
                    {e.status ? (
                      <Pill tone={statusTone(e.status)}>{titleCase(e.status)}</Pill>
                    ) : null}
                  </td>
                  <td className={`${td} text-ink-2 max-w-[220px] truncate`}>{e.brand || '–'}</td>
                  <td className={tdNum}>
                    {e.units} {e.unit}
                    {e.units === 1 ? '' : 's'}
                  </td>
                  <td className={tdNum}>{e.cost_usd === null ? '–' : fmtUsd(e.cost_usd, 3)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {history.page > 1 || history.has_more ? (
        <div className="mt-2 flex justify-end gap-3 text-[13px]">
          {history.page > 1 ? (
            <Link
              className="text-ink-2 hover:text-ink"
              href={`${base}?history=${history.page - 1}`}
            >
              Newer
            </Link>
          ) : null}
          {history.has_more ? (
            <Link
              className="text-ink-2 hover:text-ink"
              href={`${base}?history=${history.page + 1}`}
            >
              Older
            </Link>
          ) : null}
        </div>
      ) : null}
    </Card>
  )
}
