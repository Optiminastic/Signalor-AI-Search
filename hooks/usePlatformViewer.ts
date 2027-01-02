'use client'

import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useCallback, useSyncExternalStore } from 'react'

import { GUARD_QUERY } from '@/hooks/guard-query'
import type { Paging } from '@/lib/api/paging'
import { getPlatformBrands, type PlatformBrands } from '@/lib/api/platform'
import { useSession } from '@/lib/auth-client'
import { routes } from '@/lib/routes'
import { getViewAsOwner, setViewAsOwner, subscribeViewAs } from '@/lib/view-as'

/** The customer currently being viewed, or null. Re-renders when it changes. */
export function useViewAsOwner(): string | null {
  return useSyncExternalStore(subscribeViewAs, getViewAsOwner, () => null)
}

/** All customers' brands for a platform viewer (`viewer: false` for anyone else). */
export function usePlatformBrands(
  query = '',
  paging?: Paging,
): {
  data: PlatformBrands | undefined
  isLoading: boolean
  isError: boolean
  /** Why loading failed, in words, for the page to show. */
  errorMessage: string
} {
  const { data: session } = useSession()
  const email = session?.user?.email ?? ''
  const result = useQuery({
    queryKey: ['platform', 'brands', email, query, paging?.page ?? 0, paging?.pageSize ?? 0],
    queryFn: () => getPlatformBrands(query, paging),
    placeholderData: paging ? keepPreviousData : undefined,
    enabled: Boolean(email),
    staleTime: 60_000,
    ...GUARD_QUERY,
  })
  return {
    data: result.data,
    isLoading: result.isLoading,
    isError: result.isError,
    errorMessage: result.error instanceof Error ? result.error.message : '',
  }
}

/** Whether the signed-in user is a platform viewer (Signalor staff). */
export function useIsPlatformViewer(): boolean {
  return usePlatformBrands().data?.viewer ?? false
}

interface ViewAsActions {
  /** Open `owner`'s account read-only, on the brand `slug`. */
  open: (owner: string, slug: string) => void
  /** Leave the customer's account and go back to the customer list. */
  exit: () => void
}

export function useViewAsActions(): ViewAsActions {
  const queryClient = useQueryClient()
  const router = useRouter()
  // Cached pages belong to whoever was being viewed before, so drop them all.
  const open = useCallback(
    (owner: string, slug: string) => {
      setViewAsOwner(owner)
      queryClient.clear()
      router.push(`/dashboard/${slug}`)
    },
    [queryClient, router],
  )
  const exit = useCallback(() => {
    setViewAsOwner(null)
    queryClient.clear()
    router.push(routes.customers)
  }, [queryClient, router])
  return { open, exit }
}
