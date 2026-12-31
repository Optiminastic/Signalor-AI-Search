'use client'

import { useState } from 'react'

import { orderErrorMessage, usePlaceOrder } from '@/hooks/useMarketplace'
import type { Listing } from '@/lib/api/marketplace'

import { orderFormProblem } from './marketplace-format'
import type { OrderFieldsProps } from './OrderFields'

export interface OrderFormInput {
  listing: Listing
  slug: string | undefined
  brandUrl: string
  brandHost: string
  balance: number
  onPlaced: () => void
}

export interface OrderForm {
  fields: OrderFieldsProps
  message: string | null
  short: boolean
  pending: boolean
  submit: () => void
}

/** Form state, validation and submission for one listing. */
export function useOrderForm(props: OrderFormInput): OrderForm {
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
  let message: string | null = touched ? problem : null
  if (place.isError) message = orderErrorMessage(place.error)
  return {
    fields: {
      values: { targetUrl, anchorText, notes },
      onChange: { setTargetUrl, setAnchorText, setNotes },
    },
    message,
    short,
    pending: place.isPending,
    submit,
  }
}
