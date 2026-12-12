import { CalendarView } from '@/features/catalyst/components/calendar/CalendarView'
import { CatalystShell } from '@/features/catalyst/components/CatalystShell'

export default function CalendarPage(): JSX.Element {
  return (
    <CatalystShell>
      <CalendarView />
    </CatalystShell>
  )
}
