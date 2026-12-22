'use client'

import {
  type UseMutationResult,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import type { Brand } from '@/features/catalyst/brands-data'
import { ApiError } from '@/lib/api/client'
import { type BrandDetails, updateOrganization } from '@/lib/api/organizations'
import {
  type BrandSchedule,
  getSchedule,
  saveSchedule,
  type ScheduleFrequency,
} from '@/lib/api/schedule'
import { useSession } from '@/lib/auth-client'

/** The backend's own message when it sent one, else a plain fallback. */
export function settingsError(err: unknown, fallback: string): string {
  if (!(err instanceof ApiError)) return fallback
  const body = (err.data ?? {}) as Record<string, unknown>
  for (const key of ['detail', 'error', 'name', 'url']) {
    const v = body[key]
    if (typeof v === 'string' && v) return v
    if (Array.isArray(v) && typeof v[0] === 'string') return v[0]
  }
  return fallback
}

/** Accept a bare domain the way the onboarding form does. */
export function withProtocol(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed) return ''
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
}

/** Rename the brand or change its website; refreshes the brands list on success. */
export function useUpdateBrand(brand: Brand): UseMutationResult<unknown, Error, BrandDetails> {
  const queryClient = useQueryClient()
  return useMutation<unknown, Error, BrandDetails>({
    mutationFn: details =>
      updateOrganization(brand.id, { name: details.name.trim(), url: withProtocol(details.url) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['catalyst', 'brands'] }),
  })
}

interface ScheduleState {
  schedule: BrandSchedule | null
  isLoading: boolean
  isSaving: boolean
  error: string
  setFrequency: (frequency: ScheduleFrequency) => void
  setActive: (isActive: boolean) => void
}

/**
 * The brand's recurring analysis: how often it runs and whether it is paused.
 * A brand with no schedule yet gets one (weekly, on) the first time it is changed.
 */
export function useBrandSchedule(brand: Brand): ScheduleState {
  const queryClient = useQueryClient()
  const email = useSession().data?.user?.email ?? ''
  const key = ['catalyst', 'brand-schedule', brand.id, email]
  const query = useQuery({
    queryKey: key,
    enabled: Boolean(email),
    queryFn: () => getSchedule(brand.id, email),
  })
  const save = useMutation({
    mutationFn: (next: { frequency: ScheduleFrequency; isActive: boolean }) =>
      saveSchedule({
        orgId: brand.id,
        email,
        url: withProtocol(brand.url),
        brandName: brand.name,
        ...next,
      }),
    onSuccess: data => queryClient.setQueryData(key, data),
  })
  const current = query.data ?? null
  const frequency = current?.frequency ?? 'weekly'
  return {
    schedule: current,
    isLoading: query.isLoading,
    isSaving: save.isPending,
    error: save.isError ? settingsError(save.error, 'Could not save the schedule.') : '',
    setFrequency: f => save.mutate({ frequency: f, isActive: current?.isActive ?? true }),
    setActive: isActive => save.mutate({ frequency, isActive }),
  }
}

/** The site part of an address: no protocol, no "www.", no trailing slash, lower case. */
function siteOf(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/\/+$/, '')
}

/** Whether two addresses point at the same website (ignores http/https, www and a trailing slash). */
export function sameWebsite(a: string, b: string): boolean {
  return siteOf(a) === siteOf(b)
}
