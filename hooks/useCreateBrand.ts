'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'

import { ApiError } from '@/lib/api/client'
import { createOrganization } from '@/lib/api/organizations'
import { useSession } from '@/lib/auth-client'
import { routes } from '@/lib/routes'
import { launchAnalysis } from '@/services/onboarding.service'
import { useProjectStore } from '@/stores/useProjectStore'

export interface NewBrandInput {
  name: string
  url: string
}

interface UseCreateBrandResult {
  submit: (input: NewBrandInput) => void
  isPending: boolean
  /** Server-supplied message, or '' when there is no error to show. */
  error: string
}

/** Accept a bare domain the way the onboarding form does. */
function withProtocol(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed) return ''
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
}

/**
 * Surface the backend's own message rather than a generic failure.
 *
 * The onboard endpoint answers 403 with `{error, code: 'plan_limit_exceeded'}`
 * when the account is out of brand slots and 409 with `{detail}` when the domain
 * is already onboarded, so both carry text worth showing verbatim.
 */
function createBrandError(err: unknown): string {
  const fallback = 'Could not create the brand. Try again.'
  if (!(err instanceof ApiError)) return fallback
  const body = (err.data ?? {}) as { error?: unknown; detail?: unknown }
  if (typeof body.error === 'string' && body.error) return body.error
  if (typeof body.detail === 'string' && body.detail) return body.detail
  if (err.status === 409) return 'You already have a brand for this domain.'
  return fallback
}

/** The brand was saved but its first analysis did not start (it can be re-run from its dashboard). */
class AnalysisNotStarted extends Error {}

interface Created {
  orgId: number
}

/** Create the brand, then start its first analysis (as onboarding's launch step does). */
export async function createAndLaunch(input: NewBrandInput, email: string): Promise<Created> {
  const url = withProtocol(input.url)
  const name = input.name.trim()
  const org = await createOrganization({ name, url, email })
  const launched = await launchAnalysis({ url, email, orgId: org.id, brandName: name })
  if (!launched.ok) {
    throw new AnalysisNotStarted(
      `The brand was created, but its analysis did not start: ${launched.error ?? 'try Re-analyze on its dashboard.'}`,
    )
  }
  return { orgId: org.id }
}

/**
 * Create a brand, start its first analysis and open the analysing screen (which lands on
 * the brand's dashboard when the analysis finishes). Refreshes the brands list + capacity.
 */
export function useCreateBrand(onCreated: () => void): UseCreateBrandResult {
  const { data: session } = useSession()
  const email = session?.user?.email ?? ''
  const queryClient = useQueryClient()
  const router = useRouter()
  const setActiveOrgId = useProjectStore(s => s.setActiveOrgId)
  const refresh = async (): Promise<void> => {
    await queryClient.invalidateQueries({ queryKey: ['catalyst', 'brands'] })
    await queryClient.invalidateQueries({ queryKey: ['catalyst', 'brand-capacity'] })
  }

  const mutation = useMutation({
    mutationFn: (input: NewBrandInput) => createAndLaunch(input, email),
    onSuccess: async ({ orgId }) => {
      await refresh()
      // The new brand owns the fresh run, so the dashboard opens it when the analysis ends.
      setActiveOrgId(orgId)
      onCreated()
      router.push(routes.loading)
    },
    onError: async err => {
      if (err instanceof AnalysisNotStarted) await refresh()
    },
  })

  return {
    submit: (input: NewBrandInput) => mutation.mutate(input),
    isPending: mutation.isPending,
    error: mutation.isError ? brandError(mutation.error) : '',
  }
}

function brandError(err: unknown): string {
  return err instanceof AnalysisNotStarted ? err.message : createBrandError(err)
}
