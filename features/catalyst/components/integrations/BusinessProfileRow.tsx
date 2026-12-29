'use client'

import Link from 'next/link'

import {
  ConnectedBadge,
  ConnectorCard,
} from '@/features/catalyst/components/integrations/ConnectorCard'
import { useBusinessProfile } from '@/hooks/useBusinessProfile'
import { ArrowUpRight } from '@/lib/icons'

export const BUSINESS_PROFILE_NAME = 'Google Business Profile'
const FOUND =
  'Your Google Maps and search listing. Signalor checks it, its rating and its reviews every week.'
const NOT_FOUND = 'Your Google Maps and search listing. None found yet: draft one with the Agent.'
const LINK =
  'inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md border border-[var(--cat-border)] px-3 text-[12px] font-medium text-[var(--cat-ink)] transition-colors hover:bg-[var(--cat-hover)]'

interface BusinessProfileRowProps {
  orgSlug: string
}

/** Whether Google shows a listing for this brand, read by the same weekly check the Agent uses. */
export function useBusinessListingFound(orgSlug: string): boolean {
  return useBusinessProfile(orgSlug).report?.status === 'found'
}

/**
 * Google Business Profile in the integrations table. There is no sign-in: the
 * listing is checked on Google weekly, and the row opens the Agent screen where it
 * is reviewed or a new one is drafted.
 */
export function BusinessProfileRow({ orgSlug }: BusinessProfileRowProps): JSX.Element {
  const found = useBusinessListingFound(orgSlug)
  const listing = useBusinessProfile(orgSlug).report?.listing
  const href = `/dashboard/${encodeURIComponent(orgSlug)}/agent-mode?tab=business`
  return (
    <ConnectorCard
      name={BUSINESS_PROFILE_NAME}
      description={found ? FOUND : NOT_FOUND}
      // eslint-disable-next-line @next/next/no-img-element
      mark={<img src="/logos/google.svg" alt="" className="h-5 w-5 object-contain" />}
      markClassName="border border-[var(--cat-border)] bg-white"
      tone={found ? 'connected' : 'idle'}
      footer={
        found && listing?.name ? (
          <span className="block truncate text-[12px] text-[var(--cat-ink-2)]">{listing.name}</span>
        ) : undefined
      }
      action={
        <>
          {found && <ConnectedBadge />}
          <Link href={href} className={LINK}>
            {found ? 'Open' : 'Set up listing'}
            <ArrowUpRight size={13} strokeWidth={2.2} aria-hidden />
          </Link>
        </>
      }
    />
  )
}
