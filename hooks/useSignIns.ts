'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { UseMutationResult, UseQueryResult } from '@tanstack/react-query'

import { authClient, useSession } from '@/lib/auth-client'

/** One browser that can open the account. */
export interface SignIn {
  token: string
  userAgent: string
  signedInAt: Date
  lastUsedAt: Date
  isCurrent: boolean
}

const SESSIONS_KEY = ['settings', 'sign-ins']

function unwrap<T>(result: { data: T | null; error: { message?: string } | null }): T {
  if (result.error || result.data === null) {
    throw new Error(result.error?.message ?? 'Request failed')
  }
  return result.data
}

/** Every browser signed in to this account, this one first. */
export function useSignIns(): UseQueryResult<SignIn[]> {
  const current = useSession().data?.session?.token
  return useQuery({
    queryKey: [...SESSIONS_KEY, current ?? ''],
    enabled: Boolean(current),
    queryFn: async (): Promise<SignIn[]> => {
      const sessions = unwrap(await authClient.listSessions())
      return sessions
        .map(s => ({
          token: s.token,
          userAgent: s.userAgent ?? '',
          signedInAt: new Date(s.createdAt),
          lastUsedAt: new Date(s.updatedAt),
          isCurrent: s.token === current,
        }))
        .sort(
          (a, b) =>
            Number(b.isCurrent) - Number(a.isCurrent) ||
            b.lastUsedAt.getTime() - a.lastUsedAt.getTime(),
        )
    },
  })
}

/** Sign out one other browser by its token, or all of them with `null`. */
export function useSignOutBrowser(): UseMutationResult<void, Error, string | null> {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (token: string | null) => {
      unwrap(
        token ? await authClient.revokeSession({ token }) : await authClient.revokeOtherSessions(),
      )
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: SESSIONS_KEY }),
  })
}

/** Whether a Google account is linked to this one. */
export function useGoogleLinked(): UseQueryResult<boolean> {
  const email = useSession().data?.user?.email ?? ''
  return useQuery({
    queryKey: ['settings', 'google-linked', email],
    enabled: Boolean(email),
    queryFn: async () => {
      const accounts = unwrap(await authClient.listAccounts())
      return accounts.some(a => a.providerId === 'google')
    },
  })
}
