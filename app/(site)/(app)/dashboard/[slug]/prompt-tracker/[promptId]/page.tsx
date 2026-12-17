import { CatalystShell } from '@/features/catalyst/components/CatalystShell'
import { PromptDetailView } from '@/features/catalyst/components/prompt-tracker/detail/PromptDetailView'

export default function PromptDetailPage(): JSX.Element {
  return (
    <CatalystShell>
      <PromptDetailView />
    </CatalystShell>
  )
}
