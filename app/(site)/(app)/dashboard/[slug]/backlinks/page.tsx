import { AccessGate } from '@/features/catalyst/components/access/AccessGate'
import { BacklinksView } from '@/features/catalyst/components/backlinks/BacklinksView'
import { CatalystShell } from '@/features/catalyst/components/CatalystShell'

export default function BacklinksPage(): JSX.Element {
  return (
    <CatalystShell>
      <AccessGate section="backlinks" label="Backlinks">
        <BacklinksView />
      </AccessGate>
    </CatalystShell>
  )
}
