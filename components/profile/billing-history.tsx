import { formatDate, formatMoney } from '@/lib/format'
import type { AccountInvoice } from '@/services/account.service'

import { InvoiceDownload } from './invoice-download'
import { SectionCard } from './section-card'
import { SectionEmpty, SectionUnavailable } from './section-state'

function InvoiceRow({ invoice, email }: { invoice: AccountInvoice; email: string }): JSX.Element {
  return (
    <li className="flex items-center gap-3 px-5 py-3">
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-medium text-[var(--cat-ink)]">{formatDate(invoice.date)}</p>
        <p className="text-xs text-[var(--cat-ink-3)]">{invoice.id}</p>
      </div>
      <span className="rounded-full bg-[#047857]/10 px-2 py-0.5 text-[11px] font-medium text-[#047857] capitalize">
        {invoice.status}
      </span>
      <span className="w-16 text-right text-[13px] font-medium text-[var(--cat-ink)] tabular-nums">
        {formatMoney(invoice.amount, invoice.currency)}
      </span>
      <InvoiceDownload email={email} id={invoice.id} />
    </li>
  )
}

/** Past invoices with download actions. */
export function BillingHistory({
  invoices,
  email,
  unavailable = false,
}: {
  invoices: AccountInvoice[]
  email: string
  unavailable?: boolean
}): JSX.Element {
  if (unavailable || invoices.length === 0) {
    return (
      <SectionCard title="Invoices" description="Every payment, with a PDF to download.">
        {unavailable ? (
          <SectionUnavailable what="billing history" />
        ) : (
          <SectionEmpty message="No invoices yet. They appear here after your first payment." />
        )}
      </SectionCard>
    )
  }
  return (
    <SectionCard title="Invoices" description="Every payment, with a PDF to download." flush>
      <ul className="divide-y divide-[var(--cat-border-soft)]">
        {invoices.map(inv => (
          <InvoiceRow key={inv.id} invoice={inv} email={email} />
        ))}
      </ul>
    </SectionCard>
  )
}
