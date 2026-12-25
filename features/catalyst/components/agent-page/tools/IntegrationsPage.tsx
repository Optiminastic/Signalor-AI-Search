import { ConnectToolsPanel } from '@/features/catalyst/components/agent-page/tools/ConnectToolsPanel'

interface IntegrationsPageProps {
  orgSlug: string
}

/**
 * The Integrations page: every outside tool the Agent can use for this brand, to
 * connect or disconnect. The same list as the + menu beside the chat box, with room
 * to read it.
 */
export function IntegrationsPage({ orgSlug }: IntegrationsPageProps): JSX.Element {
  return (
    <div>
      <p className="mb-4 max-w-[62ch] text-[13px] leading-snug text-[var(--cat-ink-2)]">
        Connect the tools the Agent works with. It sends only after you approve, and it reads from
        connected apps only when you ask in chat.
      </p>
      <div className="rounded-md border border-[var(--cat-border)] bg-[var(--cat-card)] p-4">
        <ConnectToolsPanel orgSlug={orgSlug} />
      </div>
    </div>
  )
}
