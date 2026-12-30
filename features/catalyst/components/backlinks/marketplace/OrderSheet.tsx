'use client'

import { TickBar } from '@/features/catalyst/components/brands/BrandBits'
import { CenterDialog } from '@/features/catalyst/components/CenterDialog'
import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { SiteFavicon } from '@/features/catalyst/components/SiteFavicon'
import { NEG } from '@/features/catalyst/constants'
import type { Listing } from '@/lib/api/marketplace'
import { ShoppingBag } from '@/lib/icons'

import { formatCredits, formatTraffic } from './marketplace-format'
import { OrderFields } from './OrderFields'
import { ShortNotice } from './ShortNotice'
import { useOrderForm, type OrderForm, type OrderFormInput } from './useOrderForm'

interface OrderSheetProps extends OrderFormInput {
  onClose: () => void
}

function Title({ listing }: { listing: Listing }): JSX.Element {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[var(--cat-card-border)] bg-[var(--cat-content)]">
        <SiteFavicon domain={listing.domain} size={22} />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-[16px] font-semibold text-[var(--cat-ink)]">
          {listing.domain}
        </span>
        <span className="block truncate text-[12px] text-[var(--cat-ink-3)]">
          {listing.link_type_label} · {listing.link_rel_label}
          {listing.ai_cited ? ' · AI cites this site' : ''}
        </span>
      </span>
    </div>
  )
}

function Stats({ listing }: { listing: Listing }): JSX.Element {
  const cell = 'flex flex-col gap-1 px-3 py-2.5'
  const key = 'text-[11px] text-[var(--cat-ink-3)]'
  return (
    <div className="grid grid-cols-3 divide-x divide-[var(--cat-card-border)] rounded-xl border border-[var(--cat-card-border)]">
      <div className={cell}>
        <span className={key}>Authority</span>
        {listing.authority === null ? (
          <span className="text-[13px] text-[var(--cat-ink-3)]">—</span>
        ) : (
          <TickBar value={listing.authority} ticks={10} />
        )}
      </div>
      <div className={cell}>
        <span className={key}>Monthly traffic</span>
        <span className="text-[14px] font-semibold text-[var(--cat-ink)] tabular-nums">
          {formatTraffic(listing.traffic)}
        </span>
      </div>
      <div className={cell}>
        <span className={key}>Turnaround</span>
        <span className="text-[14px] font-semibold text-[var(--cat-ink)] tabular-nums">
          ~{listing.turnaround_days} days
        </span>
      </div>
    </div>
  )
}

function Summary({ price, balance }: { price: number; balance: number }): JSX.Element {
  const after = balance - price
  return (
    <div className="flex items-end justify-between gap-4 rounded-xl bg-[var(--cat-hover)] px-4 py-3">
      <div>
        <span className="block text-[11px] text-[var(--cat-ink-3)]">Price</span>
        <span className="text-[20px] font-semibold text-[var(--cat-ink)] tabular-nums">
          {formatCredits(price)}
        </span>
      </div>
      <div className="text-right text-[12px] text-[var(--cat-ink-2)] tabular-nums">
        <span className="block">Balance {formatCredits(balance)}</span>
        {after >= 0 && <span className="block">After order {formatCredits(after)}</span>}
      </div>
    </div>
  )
}

/** Order one placement in a centred pop-up: page, link text, notes, paid in credits. */
export function OrderSheet(props: OrderSheetProps): JSX.Element {
  const { listing, balance, onClose } = props
  const form = useOrderForm(props)
  return (
    <CenterDialog
      label={`Buy a placement on ${listing.domain}`}
      header={<Title listing={listing} />}
      onClose={onClose}
    >
      <div className="flex flex-col gap-4 px-5 pb-5">
        <Stats listing={listing} />
        <OrderFields {...form.fields} />
        <Summary price={listing.credits} balance={balance} />
        {form.short && <ShortNotice price={listing.credits} balance={balance} />}
        {form.message && (
          <p role="alert" className="text-[12.5px]" style={{ color: NEG }}>
            {form.message}
          </p>
        )}
        <OrderFooter form={form} price={listing.credits} onClose={onClose} />
      </div>
    </CenterDialog>
  )
}

interface OrderFooterProps {
  form: OrderForm
  price: number
  onClose: () => void
}

function OrderFooter({ form, price, onClose }: OrderFooterProps): JSX.Element {
  return (
    <div className="flex flex-col gap-3 border-t border-[var(--cat-border)] pt-4">
      <p className="text-[11.5px] text-[var(--cat-ink-3)]">
        You approve the article before it goes live. If the site can&apos;t publish it, your credits
        come back automatically.
      </p>
      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className="h-[34px] rounded-lg px-3 text-[13px] font-medium text-[var(--cat-ink-2)] hover:bg-[var(--cat-hover)]"
        >
          Cancel
        </button>
        {form.short ? (
          <span className="inline-flex h-[34px] items-center rounded-lg border border-[var(--cat-card-border)] px-3 text-[13px] font-medium text-[var(--cat-ink-3)]">
            Not enough credits
          </span>
        ) : (
          <PrimaryButton icon={ShoppingBag} onClick={form.submit} disabled={form.pending}>
            {form.pending ? 'Buying…' : `Buy now for ${formatCredits(price)}`}
          </PrimaryButton>
        )}
      </div>
    </div>
  )
}
