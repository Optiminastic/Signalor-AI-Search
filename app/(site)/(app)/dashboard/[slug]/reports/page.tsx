import { AccessGate } from '@/features/catalyst/components/access/AccessGate'
import { CatalystShell } from '@/features/catalyst/components/CatalystShell'
import { ReportsView } from '@/features/catalyst/components/reports/ReportsView'

export default function ReportsPage(): JSX.Element {
  return (
    <CatalystShell>
      <AccessGate section="reports" label="Reports">
        <ReportsView />
      </AccessGate>
    </CatalystShell>
  )
}
