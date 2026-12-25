'use client'

import {
  ConnectSheet,
  ConnectSteps,
} from '@/features/catalyst/components/integrations/ConnectSheet'
import type { PickerProvider } from '@/features/catalyst/components/integrations/PropertyPickerModal'
import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { ExternalLink } from '@/lib/icons'

interface GoogleCopy {
  name: string
  logo: string
  reads: string
  steps: string[]
}

const COPY: Record<PickerProvider, GoogleCopy> = {
  'google-analytics': {
    name: 'Google Analytics',
    logo: '/logos/google-analytics.svg',
    reads: 'Signalor reads your traffic. It cannot change anything in Google Analytics.',
    steps: [
      'Sign in with the Google account that has your GA4 property.',
      'Allow read-only access to Google Analytics.',
      'Choose which GA4 property this brand reads. An account can have several.',
    ],
  },
  'search-console': {
    name: 'Search Console',
    logo: '/logos/search-console.svg',
    reads: 'Signalor reads your search data. It cannot change anything in Search Console.',
    steps: [
      'Sign in with the Google account that has your verified site.',
      'Allow read-only access to Search Console.',
      'Choose which property this brand reads. An account can have several.',
    ],
  },
}

interface GoogleConnectSheetProps {
  provider: PickerProvider
  /** True while the sign-in link is being fetched. */
  busy: boolean
  /** Starts the Google sign-in; the browser leaves for Google and comes back. */
  onContinue: () => void
  onClose: () => void
}

/**
 * Before the Google sign-in: what will be asked, in order. The last step, choosing
 * the property, is the one people miss; naming it up front is why this exists.
 */
export function GoogleConnectSheet(props: GoogleConnectSheetProps): JSX.Element {
  const { provider, busy, onContinue, onClose } = props
  const copy = COPY[provider]
  return (
    <ConnectSheet
      title={`Connect ${copy.name}`}
      subtitle={copy.reads}
      logo={copy.logo}
      onClose={onClose}
    >
      <ConnectSteps steps={copy.steps} />
      <PrimaryButton
        icon={ExternalLink}
        disabled={busy}
        onClick={onContinue}
        wrapperClassName="self-start"
      >
        {busy ? 'Opening Google…' : 'Continue with Google'}
      </PrimaryButton>
    </ConnectSheet>
  )
}
