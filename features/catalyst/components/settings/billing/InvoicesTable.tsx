'use client'

import { useSearchParams } from 'next/navigation'

import { InvoiceDownload } from '@/components/profile/invoice-download'
import { SkeletonTable } from '@/features/catalyst/components/skeletons/SkeletonTable'
import { useAccountEmail, useInvoices } from '@/hooks/useAccountSettings'
import type { Invoice } from '@/lib/api/payments'
import { formatDate } from '@/lib/format'

import { invoiceAmount, isPaid } from '../shared/plan-words'
import { TABLE, TD, TH } from '../shared/settings-styles'
import { SettingsCard } from '../shared/SettingsCard'
import { SettingsState } from '../shared/SettingsState'
import { StatusChip } from '../shared/StatusChip'

import { invoiceSummary } from './invoice-totals'

interface InvoiceRowProps {
  invoice: Invoice
  email: string
  /** The payment another page linked to. */
  marked: boolean
}

function InvoiceRow({ invoice, email, marked }: InvoiceRowProps): JSX.Element {
  const paid = isPaid(invoice)
  return (
    <tr className={marked ? 'bg-[rgba(224,74,61,0.07)]' : ''}>
      <td className={`${TD} whitespace-nowrap`}>
        {invoice.created_at ? formatDate(invoice.created_at) : 'Date not available'}
      </td>
      <td className={`${TD} hidden w-full max-w-0 @lg:table-cell`}>
        <span className="block truncate text-[var(--cat-ink-3)]" title={invoice.payment_id}>
          {invoice.payment_id}
        </span>
      </td>
      <td className={`${TD} hidden @sm:table-cell`}>
        <StatusChip tone={paid ? 'good' : 'warn'}>
          {paid ? 'Paid' : (invoice.status ?? 'Unknown').replaceAll('_', ' ')}
        </StatusChip>
      </td>
      <td className={`${TD} text-right font-medium whitespace-nowrap tabular-nums`}>
        {invoiceAmount(invoice)}
      </td>
      <td className={`${TD} text-right`}>
        {paid && <InvoiceDownload email={email} id={invoice.payment_id} />}
      </td>
    </tr>
  )
}

function Table({ invoices, email }: { invoices: Invoice[]; email: string }): JSX.Element {
  // Settings > Credits links to the payment that added the credits.
  const linked = useSearchParams()?.get('payment')
  return (
    <table className={TABLE}>
      <thead>
        <tr>
          <th className={TH}>Date</th>
          <th className={`${TH} hidden @lg:table-cell`}>Payment number</th>
          <th className={`${TH} hidden @sm:table-cell`}>Status</th>
          <th className={`${TH} text-right`}>Amount</th>
          <th className={TH} aria-label="Download" />
        </tr>
      </thead>
      <tbody>
        {invoices.map(i => (
          <InvoiceRow
            key={i.payment_id}
            invoice={i}
            email={email}
            marked={i.payment_id === linked}
          />
        ))}
      </tbody>
    </table>
  )
}

/** Every payment with its PDF. */
export function InvoicesTable(): JSX.Element {
  const { data, isError } = useInvoices()
  const email = useAccountEmail()
  return (
    <SettingsCard title="Invoices" note={data && invoiceSummary(data)} flush>
      <SettingsState
        what="invoices"
        skeleton={<SkeletonTable rows={4} columns={['w-28', 'w-14', 'w-16']} />}
        isError={isError}
        ready={Boolean(data)}
      >
        {data && data.length > 0 ? (
          <Table invoices={data} email={email} />
        ) : (
          <p className="px-5 pb-4 text-[13px] text-[var(--cat-ink-3)]">
            Each payment appears here with a PDF to download.
          </p>
        )}
      </SettingsState>
    </SettingsCard>
  )
}
