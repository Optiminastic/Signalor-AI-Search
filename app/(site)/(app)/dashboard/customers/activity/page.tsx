import { CatalystShell } from '@/features/catalyst/components/CatalystShell'
import { ActivityView } from '@/features/catalyst/components/platform/ActivityView'

export default function CustomerActivityPage(): JSX.Element {
  return (
    <CatalystShell>
      <ActivityView />
    </CatalystShell>
  )
}
