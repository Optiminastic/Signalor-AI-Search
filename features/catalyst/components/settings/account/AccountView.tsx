'use client'

import { useAgencyRole } from '@/hooks/useAgencyRole'

import { SettingsHead } from '../SettingsHead'

import { DeleteAccountCard } from './DeleteAccountCard'
import { EmailsCard } from './EmailsCard'
import { ProfileCard } from './ProfileCard'
import { SignedInBrowsersCard } from './SignedInBrowsersCard'
import { SignInMethodsCard } from './SignInMethodsCard'
import { TeamCard } from './TeamCard'

/** Settings > Account. */
export function AccountView(): JSX.Element {
  const { isAdmin } = useAgencyRole()
  return (
    <div className="@container">
      <SettingsHead
        title="Account"
        description={isAdmin ? 'You, your team and how you sign in' : 'You and how you sign in'}
      />
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-3.5 @3xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div className="space-y-3.5">
          <ProfileCard />
          <EmailsCard />
        </div>
        <div className="space-y-3.5">
          <SignInMethodsCard />
          <SignedInBrowsersCard />
        </div>
      </div>
      <div className="mt-3.5 space-y-3.5">
        <TeamCard />
        <DeleteAccountCard />
      </div>
    </div>
  )
}
