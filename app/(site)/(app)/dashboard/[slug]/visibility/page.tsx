import { redirect } from 'next/navigation'
import { Suspense } from 'react'

import { CatalystShell } from '@/features/catalyst/components/CatalystShell'
import { MonitoringTabs } from '@/features/catalyst/components/monitoring/MonitoringTabs'

interface PageProps {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ tab?: string; view?: string }>
}

export default async function CatalystVisibilityPage({
  params,
  searchParams,
}: PageProps): Promise<JSX.Element> {
  const [{ slug }, { tab, view }] = await Promise.all([params, searchParams])
  // The Brand tab (profile + analytics) moved into Settings; keep its old links working.
  if (tab === 'brand') {
    redirect(`/settings/brands/${slug}${view === 'analytics' ? '/analytics' : ''}`)
  }
  return (
    <CatalystShell>
      <Suspense>
        <MonitoringTabs />
      </Suspense>
    </CatalystShell>
  )
}
