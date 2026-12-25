'use client'

import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

import { ConnectSheet } from '@/features/catalyst/components/integrations/ConnectSheet'
import { GAPropertyPicker } from '@/features/integrations/components/GAPropertyPicker'
import { GscSitePicker } from '@/features/integrations/components/GscSitePicker'
import { CheckCircle2, Loader2 } from '@/lib/icons'

/** Which Google provider's property is being chosen. */
export type PickerProvider = 'google-analytics' | 'search-console'

const COPY: Record<
  PickerProvider,
  { title: string; description: string; syncing: string; logo: string }
> = {
  'google-analytics': {
    title: 'Choose a GA4 property',
    description: 'Pick the property this brand reads its traffic from.',
    syncing: 'the analytics cards',
    logo: '/logos/google-analytics.svg',
  },
  'search-console': {
    title: 'Choose a Search Console property',
    description: 'Pick the property this brand reads its search data from.',
    syncing: 'the Search Console cards',
    logo: '/logos/search-console.svg',
  },
}

/** Bound and syncing. Stays in the modal so the page behind it never changes. */
function SavedNote({ syncing, onClose }: { syncing: string; onClose: () => void }): JSX.Element {
  return (
    <div className="flex flex-col items-start gap-2">
      <p className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#1e8a5c]">
        <CheckCircle2 className="h-4 w-4" />
        Property connected
      </p>
      <p className="inline-flex items-center gap-1.5 text-[12.5px] text-[var(--cat-ink-2)]">
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
        First sync in progress, usually 1-2 minutes.
      </p>
      <p className="text-[12px] text-[var(--cat-ink-3)]">
        You can keep working; {syncing} fill in automatically as data lands.
      </p>
      <button
        type="button"
        onClick={onClose}
        className="bg-primary-strong mt-1 inline-flex h-8 items-center rounded-md px-3.5 text-[12.5px] font-medium text-white transition-opacity hover:opacity-90"
      >
        Done
      </button>
    </div>
  )
}

interface PropertyPickerModalProps {
  provider: PickerProvider
  email: string
  /** The brand on screen: the property is listed with, and saved to, its own sign-in. */
  orgId?: number
  onClose: () => void
}

/**
 * Property selection for GA4 and Search Console, on the Integrations page.
 *
 * It opens in the same right-side panel as every other connect step, over the
 * row it configures, so choosing a property never leaves the page.
 *
 * The pickers themselves are unchanged — they already took `email` + `onDone`,
 * so they drop straight in here and stay shared with the OAuth callback route
 * that Google redirects to (which has to remain a standalone page).
 */
export function PropertyPickerModal({
  provider,
  email,
  orgId,
  onClose,
}: PropertyPickerModalProps): JSX.Element {
  const [saved, setSavedFlag] = useState(false)
  const queryClient = useQueryClient()
  const copy = COPY[provider]
  // The row behind the dialog shows which property is bound: read it again once saved.
  const setSaved = (value: boolean): void => {
    setSavedFlag(value)
    void queryClient.invalidateQueries({ queryKey: ['catalyst', 'integrations'] })
  }

  return (
    <ConnectSheet title={copy.title} subtitle={copy.description} logo={copy.logo} onClose={onClose}>
      {saved ? (
        <SavedNote syncing={copy.syncing} onClose={onClose} />
      ) : (
        <Picker provider={provider} email={email} orgId={orgId} onDone={() => setSaved(true)} />
      )}
    </ConnectSheet>
  )
}

interface PickerProps {
  provider: PickerProvider
  email: string
  orgId?: number
  onDone: () => void
}

function Picker({ provider, ...rest }: PickerProps): JSX.Element {
  return provider === 'google-analytics' ? (
    <GAPropertyPicker {...rest} />
  ) : (
    <GscSitePicker {...rest} />
  )
}
