'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { UseMutationResult, UseQueryResult } from '@tanstack/react-query'

import {
  getAccountBrands,
  getAiUsage,
  getEmailChoices,
  getUsageDetail,
  setEmailChoice,
  type AccountBrand,
  type AiUsage,
  type EmailChoice,
  type EmailKind,
  type UsageDetail,
} from '@/lib/api/account-settings'
import {
  getSubscriptionStatus,
  getUsage,
  listInvoices,
  type Invoice,
  type Subscription,
  type Usage,
} from '@/lib/api/payments'
import {
  getProfile,
  removeProfilePhoto,
  updateProfile,
  uploadProfilePhoto,
  type Profile,
  type ProfileEdits,
} from '@/lib/api/profile'
import { authClient, useSession } from '@/lib/auth-client'

/** Every key starts with 'settings' + what it holds, so cancelling a plan refreshes them all. */
const key = (what: string, email: string): string[] => ['settings', what, email, 'account']

export function useAccountEmail(): string {
  return useSession().data?.user?.email ?? ''
}

function useAccountQuery<T>(what: string, load: (email: string) => Promise<T>): UseQueryResult<T> {
  const email = useAccountEmail()
  return useQuery({
    queryKey: key(what, email),
    enabled: Boolean(email),
    queryFn: () => load(email),
  })
}

export const useProfile = (): UseQueryResult<Profile> => useAccountQuery('profile', getProfile)
export const useSubscription = (): UseQueryResult<Subscription> =>
  useAccountQuery('subscription', getSubscriptionStatus)
export const useUsage = (): UseQueryResult<Usage> => useAccountQuery('usage', getUsage)
export const useInvoices = (): UseQueryResult<Invoice[]> =>
  useAccountQuery('invoices', listInvoices)
export const useUsageDetail = (): UseQueryResult<UsageDetail> =>
  useAccountQuery('usage-detail', getUsageDetail)
export const useAiUsage = (): UseQueryResult<AiUsage> => useAccountQuery('ai-usage', getAiUsage)
export const useAccountBrands = (): UseQueryResult<AccountBrand[]> =>
  useAccountQuery('brands', getAccountBrands)
export const useEmailChoices = (): UseQueryResult<EmailChoice[]> =>
  useAccountQuery('emails', getEmailChoices)

/** Save the profile, and keep the name shown around the app the same. */
export function useSaveProfile(): UseMutationResult<void, Error, ProfileEdits> {
  const email = useAccountEmail()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (edits: ProfileEdits) => {
      await updateProfile(edits)
      const name = `${edits.first_name} ${edits.last_name}`.trim()
      if (name) await authClient.updateUser({ name })
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key('profile', email) }),
  })
}

/** Upload a new photo, or remove the current one with `null`. */
export function useSavePhoto(): UseMutationResult<void, Error, File | null> {
  const email = useAccountEmail()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (photo: File | null) => {
      if (photo) await uploadProfilePhoto(photo)
      else await removeProfilePhoto()
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key('profile', email) }),
  })
}

export function useSetEmailChoice(): UseMutationResult<
  EmailChoice[],
  Error,
  { kind: EmailKind; enabled: boolean }
> {
  const email = useAccountEmail()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ kind, enabled }) => setEmailChoice(kind, enabled),
    onSuccess: emails => queryClient.setQueryData(key('emails', email), emails),
  })
}
