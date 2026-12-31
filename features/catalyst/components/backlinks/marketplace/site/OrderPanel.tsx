'use client'

import { Card } from '@/features/catalyst/components/Card'
import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { NEG } from '@/features/catalyst/constants'
import { ShoppingBag } from '@/lib/icons'

import { formatCredits } from '../marketplace-format'
import { OrderFields } from '../OrderFields'
import { ShortNotice } from '../ShortNotice'
import { useOrderForm, type OrderFormInput } from '../useOrderForm'

function Price({ price, balance }: { price: number; balance: number }): JSX.Element {
  const left = balance - price
  return (
    <div className="flex items-start justify-between gap-3 border-t border-[var(--cat-border)] pt-3.5">
      <span className="text-[13px] text-[var(--cat-ink-2)]">Price</span>
      <span className="text-right">
        <span className="block text-[17px] font-semibold text-[var(--cat-ink)] tabular-nums">
          {formatCredits(price)}
        </span>
        <span className="block text-[12px] text-[var(--cat-ink-3)] tabular-nums">
          Balance {balance.toLocaleString('en-US')}
          {left >= 0 && `, then ${left.toLocaleString('en-US')} left`}
        </span>
      </span>
    </div>
  )
}

/** The order form beside a site's details, paid in credits. */
export function OrderPanel(props: OrderFormInput): JSX.Element {
  const { listing, balance } = props
  const form = useOrderForm(props)
  return (
    <Card className="gap-4 !p-5">
      <h3 className="text-[14.5px] font-semibold text-[var(--cat-ink)]">Order this link</h3>
      <OrderFields {...form.fields} stacked />
      <Price price={listing.credits} balance={balance} />
      {form.short && <ShortNotice price={listing.credits} balance={balance} />}
      {form.message && (
        <p role="alert" className="text-[12.5px]" style={{ color: NEG }}>
          {form.message}
        </p>
      )}
      <PrimaryButton
        icon={ShoppingBag}
        wrapperClassName="w-full"
        className="justify-center"
        disabled={form.short || form.pending}
        onClick={form.submit}
      >
        {form.pending ? 'Buying…' : 'Buy now'}
      </PrimaryButton>
      <p className="text-[12px] leading-[17px] text-[var(--cat-ink-3)]">
        We confirm availability with the publisher after you order. If it can&apos;t be placed, your
        credits come back.
      </p>
    </Card>
  )
}
