'use client'

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { ApiError } from '@/lib/api/client'
import {
  cancelMarketplaceOrder,
  getMarketplace,
  getMarketplaceOrders,
  getMarketplaceSite,
  placeMarketplaceOrder,
  type MarketplaceOrder,
  type MarketplaceOrders,
  type MarketplacePage,
  type MarketplaceQuery,
  type MarketplaceSite,
  type NewOrder,
} from '@/lib/api/marketplace'

const KEY = ['catalyst', 'marketplace'] as const

export function useMarketplace(slug: string | undefined, query: MarketplaceQuery) {
  return useQuery<MarketplacePage>({
    queryKey: [...KEY, 'browse', slug ?? '', query],
    enabled: Boolean(slug),
    placeholderData: keepPreviousData,
    queryFn: () => getMarketplace(slug as string, query),
  })
}

export function useMarketplaceSite(slug: string | undefined, domain: string) {
  return useQuery<MarketplaceSite>({
    queryKey: [...KEY, 'site', slug ?? '', domain],
    enabled: Boolean(slug && domain),
    queryFn: () => getMarketplaceSite(slug as string, domain),
  })
}

export function useMarketplaceOrders(slug: string | undefined) {
  return useQuery<MarketplaceOrders>({
    queryKey: [...KEY, 'orders', slug ?? ''],
    enabled: Boolean(slug),
    queryFn: () => getMarketplaceOrders(slug as string),
  })
}

/** Everything that shows a balance or an order refreshes after a change. */
function useRefresh(): () => void {
  const client = useQueryClient()
  return () => {
    void client.invalidateQueries({ queryKey: KEY })
    void client.invalidateQueries({ queryKey: ['catalyst', 'citation-gaps'] })
  }
}

export function usePlaceOrder(slug: string | undefined) {
  const refresh = useRefresh()
  return useMutation<MarketplaceOrder, unknown, NewOrder>({
    mutationFn: body => placeMarketplaceOrder(slug as string, body),
    onSuccess: refresh,
  })
}

export function useCancelOrder(slug: string | undefined) {
  const refresh = useRefresh()
  return useMutation<MarketplaceOrder, unknown, number>({
    mutationFn: orderId => cancelMarketplaceOrder(slug as string, orderId),
    onSuccess: refresh,
  })
}

/** A sentence the customer can act on, from any order error. */
export function orderErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    const data = (error.data ?? {}) as {
      detail?: string
      code?: string
      needed?: number
      balance?: number
    }
    if (data.code === 'insufficient_credits' && data.needed !== undefined) {
      const short = data.needed - (data.balance ?? 0)
      return `Not enough credits: this needs ${data.needed.toLocaleString()} and you have ${(data.balance ?? 0).toLocaleString()} (${short.toLocaleString()} short).`
    }
    if (error.status === 401) return 'Please sign in again to place an order.'
    if (data.detail) return data.detail
  }
  return 'Could not place the order. Please try again.'
}
