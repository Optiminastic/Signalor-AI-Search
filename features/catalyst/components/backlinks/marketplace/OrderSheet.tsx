'use client'

import { useState } from 'react'

import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { SideSheet } from '@/features/catalyst/components/SideSheet'
import { NEG } from '@/features/catalyst/constants'
import { orderErrorMessage, usePlaceOrder } from '@/hooks/useMarketplace'
import type { Listing } from '@/lib/api/marketplace'
import { ShoppingBag } from '@/lib/icons'

import { ListingSite } from './ListingSite'
import { formatCredits, formatTraffic, orderFormProblem } from './marketplace-format'

const LABEL = 'mb-1 block text-[12px] font-medium text-[var(--cat-ink-2)]'
const FIELD =
  'h-[36px] w-full rounded-lg border border-[var(--cat-card-border)] bg-[var(--cat-card)] px-3 text-[13px] text-[var(--cat-ink)] outline-none focus:border-[var(--cat-ink-3)]'

interface OrderSheetProps {
  listing: Listing
  slug: string | undefined
  brandUrl: string
  brandHost: string
  balance: number
  onClose: () => void
  onPlaced: () => void
}

function Facts({ listing }: { listing: Listing }): JSX.Element {
  const facts = [
    ['Authority', listing.authority === null ? '—' : `${listing.authority} / 100`],
    ['Monthly traffic', formatTraffic(listing.traffic)],
    ['Turnaround', `about ${listing.turnaround_days} days`],
  ]
  return (
    <dl className="grid grid-cols-3 gap-3 rounded-xl border border-[var(--cat-card-border)] p-3">
      {facts.map(([k, v]) => (
        <div key={k}>
          <dt className="text-[11px] text-[var(--cat-ink-3)]">{k}</dt>
          <dd className="text-[13px] font-semibold text-[var(--cat-ink)] tabular-nums">{v}</dd>
        </div>
      ))}
    </dl>
  )
}

function Cost({ price, balance }: { price: number; balance: number }): JSX.Element {
  const after = balance - price
  return (
    <div className="flex flex-col gap-1 rounded-xl bg-[var(--cat-hover)] p-3 text-[13px] tabular-nums">
      <Line label="Price" value={formatCredits(price)} strong />
      <Line label="Your balance" value={formatCredits(balance)} />
      <Line
        label="After this order"
        value={after >= 0 ? formatCredits(after) : `${formatCredits(-after)} short`}
        color={after < 0 ? NEG : undefined}
      />
    </div>
  )
}

interface LineProps {
  label: string
  value: string
  strong?: boolean
  color?: string
}

function Line({ label, value, strong, color }: LineProps): JSX.Element {
  return (
    <div className="flex justify-between gap-3">
      <span className="text-[var(--cat-ink-2)]">{label}</span>
      <span className={strong ? 'font-semibold text-[var(--cat-ink)]' : ''} style={{ color }}>
        {value}
      </span>
    </div>
  )
}

interface OrderForm {
  values: { targetUrl: string; anchorText: string; notes: string }
  setters: OrderFieldsProps['onChange']
  message: string | null
  short: boolean
  pending: boolean
  submit: () => void
}

/** Form state, validation and submission for one listing. */
function useOrderForm(props: OrderSheetProps): OrderForm {
  const { listing, slug, brandUrl, brandHost, balance, onPlaced } = props
  const [targetUrl, setTargetUrl] = useState(brandUrl)
  const [anchorText, setAnchorText] = useState('')
  const [notes, setNotes] = useState('')
  const [touched, setTouched] = useState(false)
  const place = usePlaceOrder(slug)
  const problem = orderFormProblem({ targetUrl, anchorText }, brandHost)
  const short = balance < listing.credits

  const submit = (): void => {
    setTouched(true)
    if (problem || short) return
    place.mutate(
      {
        product_id: listing.id,
        target_url: targetUrl.trim(),
        anchor_text: anchorText.trim(),
        notes,
      },
      { onSuccess: onPlaced },
    )
  }
  return {
    values: { targetUrl, anchorText, notes },
    setters: { setTargetUrl, setAnchorText, setNotes },
    message: formMessage({
      short,
      error: place.isError ? place.error : null,
      problem: touched ? problem : null,
    }),
    short,
    pending: place.isPending,
    submit,
  }
}

interface MessageInput {
  short: boolean
  error: unknown
  problem: string | null
}

function formMessage({ short, error, problem }: MessageInput): string | null {
  if (short) return 'You need more credits for this site.'
  if (error) return orderErrorMessage(error)
  return problem
}

/** Order one placement: page to link to, link text, optional notes, paid in credits. */
export function OrderSheet(props: OrderSheetProps): JSX.Element {
  const { listing, balance, onClose } = props
  const form = useOrderForm(props)
  return (
    <SideSheet
      label={`Order a placement on ${listing.domain}`}
      header={<SheetTitle />}
      onClose={onClose}
    >
      <div className="flex w-full max-w-[560px] flex-col gap-4 p-5">
        <ListingSite listing={listing} />
        <Facts listing={listing} />
        <OrderFields values={form.values} onChange={form.setters} />
        <Cost price={listing.credits} balance={balance} />
        <p className="text-[12px] text-[var(--cat-ink-3)]">
          You approve the article before it goes live. If the site can&apos;t publish it, your
          credits come back automatically.
        </p>
        {form.message && (
          <p role="alert" className="text-[12.5px]" style={{ color: NEG }}>
            {form.message}
          </p>
        )}
        <PrimaryButton
          icon={ShoppingBag}
          onClick={form.submit}
          disabled={form.pending || form.short}
        >
          {form.pending ? 'Placing order…' : `Order for ${formatCredits(listing.credits)}`}
        </PrimaryButton>
      </div>
    </SideSheet>
  )
}

function SheetTitle(): JSX.Element {
  return (
    <div className="min-w-0">
      <p className="text-[15px] font-semibold text-[var(--cat-ink)]">Order a placement</p>
      <p className="text-[12px] text-[var(--cat-ink-3)]">An article on this site linking to you</p>
    </div>
  )
}

interface OrderFieldsProps {
  values: { targetUrl: string; anchorText: string; notes: string }
  onChange: {
    setTargetUrl: (v: string) => void
    setAnchorText: (v: string) => void
    setNotes: (v: string) => void
  }
}

function OrderFields({ values, onChange }: OrderFieldsProps): JSX.Element {
  return (
    <div className="flex flex-col gap-3">
      <label>
        <span className={LABEL}>Page to link to</span>
        <input
          className={FIELD}
          value={values.targetUrl}
          onChange={e => onChange.setTargetUrl(e.target.value)}
          placeholder="https://yoursite.com/page"
          inputMode="url"
        />
      </label>
      <label>
        <span className={LABEL}>Link text (anchor)</span>
        <input
          className={FIELD}
          value={values.anchorText}
          onChange={e => onChange.setAnchorText(e.target.value)}
          maxLength={300}
          placeholder="e.g. custom phone cases"
        />
      </label>
      <label>
        <span className={LABEL}>Notes for the writer (optional)</span>
        <textarea
          className={`${FIELD} h-[72px] py-2`}
          value={values.notes}
          onChange={e => onChange.setNotes(e.target.value)}
          maxLength={2000}
          placeholder="Topic ideas, things to mention or avoid"
        />
      </label>
    </div>
  )
}
