import { CatalystShell } from '@/features/catalyst/components/CatalystShell'
import { PlanView } from '@/features/catalyst/components/plan/PlanView'

export default function PlanPage(): JSX.Element {
  return (
    <CatalystShell>
      <PlanView />
    </CatalystShell>
  )
}
