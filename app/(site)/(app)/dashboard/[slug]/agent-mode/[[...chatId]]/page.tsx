import { AccessGate } from '@/features/catalyst/components/access/AccessGate'
import { AgentModePage } from '@/features/catalyst/components/agent-page/AgentModePage'
import { PhoneSwitch } from '@/features/catalyst/components/phone/PhoneSwitch'

/** Full-page Signalor.ai Agent (intro on first visit, then the chat). No dashboard shell. */
export default function AgentModeRoute(): JSX.Element | null {
  return (
    <PhoneSwitch>
      <AccessGate section="agent" label="Agent">
        <AgentModePage />
      </AccessGate>
    </PhoneSwitch>
  )
}
