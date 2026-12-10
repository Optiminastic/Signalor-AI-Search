import { Suspense } from 'react'

import { CatalystShell } from '@/features/catalyst/components/CatalystShell'
import { ContentStudioView } from '@/features/catalyst/components/content-studio/ContentStudioView'

export default function ContentStudioPage(): JSX.Element {
  return (
    <CatalystShell>
      {/* The studio reads ?tab, ?action and ?draft from the URL. */}
      <Suspense>
        <ContentStudioView />
      </Suspense>
    </CatalystShell>
  )
}
