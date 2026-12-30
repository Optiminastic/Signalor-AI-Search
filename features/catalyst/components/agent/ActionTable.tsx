import { OffpagePanel } from '@/features/catalyst/components/actions/OffpagePanel'
import { ActionRow } from '@/features/catalyst/components/agent/ActionRow'
import { ctaWidth } from '@/features/catalyst/components/agent/ActionRowCta'
import { AgentSectionPanel } from '@/features/catalyst/components/agent/AgentSectionPanel'
import { ContentActionRow } from '@/features/catalyst/components/agent/ContentActionRow'
import type { AgentAction } from '@/lib/api/agent'
import type { LucideIcon } from '@/lib/icons'
import { FileText, Layout } from '@/lib/icons'

/** The plan's group that also lists the sites AI cited. */
export const OFF_PAGE = 'Off-page'

const GROUP_ICON: Record<string, LucideIcon> = {
  Content: FileText,
  'On-site': Layout,
}

function ColumnHeader({ group }: { group: string }): JSX.Element {
  return (
    <div className="flex items-center gap-3 border-b border-[var(--cat-border-soft)] px-4 py-2 text-[10px] font-semibold tracking-wide text-[var(--cat-ink-3)] uppercase">
      <span className="w-8 shrink-0" />
      <span className="flex-1">Action</span>
      <span className="hidden w-[108px] shrink-0 text-right md:block">Priority</span>
      <span className="hidden w-[56px] shrink-0 text-right lg:block">Effort</span>
      <span className={`${ctaWidth(group)} shrink-0`} />
    </div>
  )
}

interface ActionTableProps {
  group: string
  actions: AgentAction[]
}

function Rows({ group, actions }: ActionTableProps): JSX.Element {
  return (
    <>
      {group !== 'Content' && <ColumnHeader group={group} />}
      <div className="divide-y divide-[var(--cat-border-soft)]">
        {actions.map(a =>
          group === 'Content' ? (
            <ContentActionRow key={a.action_id} action={a} />
          ) : (
            <ActionRow key={a.action_id} action={a} group={group} />
          ),
        )}
      </div>
    </>
  )
}

export function ActionTable({ group, actions }: ActionTableProps): JSX.Element {
  const rows = <Rows group={group} actions={actions} />
  if (group === OFF_PAGE) return <OffpagePanel count={actions.length}>{rows}</OffpagePanel>
  return (
    <AgentSectionPanel
      icon={GROUP_ICON[group] ?? Layout}
      title={group}
      count={actions.length}
      badge={group === 'Content' ? 'Agent' : undefined}
    >
      {rows}
    </AgentSectionPanel>
  )
}
