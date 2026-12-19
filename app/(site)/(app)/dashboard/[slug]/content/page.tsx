import { CatalystShell } from '@/features/catalyst/components/CatalystShell'
import { ContentView } from '@/features/catalyst/components/content-studio/ContentView'

export default function ContentPage(): JSX.Element {
  return (
    <CatalystShell>
      <ContentView />
    </CatalystShell>
  )
}
