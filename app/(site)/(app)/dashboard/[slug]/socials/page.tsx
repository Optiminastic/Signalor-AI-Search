import { Suspense } from 'react'

import { CatalystShell } from '@/features/catalyst/components/CatalystShell'
import { SocialView } from '@/features/catalyst/components/socials/SocialView'

export default function SocialPage(): JSX.Element {
  return (
    <CatalystShell>
      <Suspense>
        <SocialView />
      </Suspense>
    </CatalystShell>
  )
}
