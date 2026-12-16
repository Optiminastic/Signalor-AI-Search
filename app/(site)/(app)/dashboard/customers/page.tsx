import { CatalystShell } from '@/features/catalyst/components/CatalystShell'
import { CustomersView } from '@/features/catalyst/components/platform/CustomersView'

export default function CustomersPage(): JSX.Element {
  return (
    <CatalystShell>
      <CustomersView />
    </CatalystShell>
  )
}
