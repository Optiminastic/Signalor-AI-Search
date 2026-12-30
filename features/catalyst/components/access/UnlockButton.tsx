'use client'

import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { Lock } from '@/lib/icons'
import { routes } from '@/lib/routes'

interface UnlockButtonProps {
  /** What it unlocks, for the button's name: "Unlock Competitors". */
  label: string
}

/** Sends the account to the plans page to pay for the part it cannot see. */
export function UnlockButton({ label }: UnlockButtonProps): JSX.Element {
  return (
    <PrimaryButton icon={Lock} onClick={() => window.location.assign(routes.pricing)}>
      {`Unlock ${label}`}
    </PrimaryButton>
  )
}
