import { DangerZone } from '@/components/profile/danger-zone'
import { ProfileHeader } from '@/components/profile/profile-header'
import { TeamCard } from '@/components/profile/team-card'
import { SettingsHead } from '@/features/catalyst/components/settings/SettingsHead'
import { loadSettingsAccount } from '@/services/settings-account'

export const dynamic = 'force-dynamic'

export default async function AccountSettingsPage(): Promise<JSX.Element> {
  const data = await loadSettingsAccount()
  return (
    <>
      <SettingsHead title="Account" description="Your profile and the people in your workspace." />
      <div className="space-y-5">
        <ProfileHeader user={data.user} planLabel={data.plan.label} />
        <TeamCard />
        <DangerZone email={data.user.email} />
      </div>
    </>
  )
}
