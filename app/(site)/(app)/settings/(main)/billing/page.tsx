import { BillingHistory } from '@/components/profile/billing-history'
import { SubscriptionCard } from '@/components/profile/subscription-card'
import { SettingsHead } from '@/features/catalyst/components/settings/SettingsHead'
import { loadSettingsAccount } from '@/services/settings-account'

export const dynamic = 'force-dynamic'

export default async function BillingSettingsPage(): Promise<JSX.Element> {
  const data = await loadSettingsAccount()
  return (
    <>
      <SettingsHead title="Billing" description="Payments and invoices for your plan." />
      <div className="space-y-5">
        <SubscriptionCard />
        <BillingHistory
          invoices={data.invoices}
          email={data.user.email}
          unavailable={data.unavailable.invoices}
        />
      </div>
    </>
  )
}
