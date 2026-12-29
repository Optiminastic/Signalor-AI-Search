'use client'

import {
  CircleCheck,
  CircleX,
  Clock,
  Inbox,
  TriangleAlert,
  UserPlus,
  type LucideIcon,
} from 'lucide-react'
import { useState } from 'react'

import {
  awaitingCount,
  splitResults,
  type ActionResult,
  type NeedsContactItem,
} from '@/features/catalyst/agent-approvals'
import {
  filterOptions,
  matchesFilter,
  type ApprovalFilter,
} from '@/features/catalyst/approval-filters'
import {
  approvalSummary,
  SECTION_IDS,
  splitPending,
  splitSettled,
} from '@/features/catalyst/approval-groups'
import {
  MUTED_TEXT,
  SECONDARY_BUTTON,
  SECTION_TITLE,
} from '@/features/catalyst/components/agent-page/approvals/approval-styles'
import { ApprovalCard } from '@/features/catalyst/components/agent-page/approvals/ApprovalCard'
import { ApprovalFilters } from '@/features/catalyst/components/agent-page/approvals/ApprovalFilters'
import { ApprovalRow } from '@/features/catalyst/components/agent-page/approvals/ApprovalRow'
import { ApprovalsEmpty } from '@/features/catalyst/components/agent-page/approvals/ApprovalsEmpty'
import { ApprovalsHeader } from '@/features/catalyst/components/agent-page/approvals/ApprovalsHeader'
import { ApprovalsOverview } from '@/features/catalyst/components/agent-page/approvals/ApprovalsOverview'
import { ApprovalSummary } from '@/features/catalyst/components/agent-page/approvals/ApprovalSummary'
import { NeedsContactRow } from '@/features/catalyst/components/agent-page/approvals/NeedsContactRow'
import type { ContactChoice } from '@/lib/api/agent-mode-activity'
import type { AgentAction } from '@/lib/api/agent-mode-approvals'
import { Loader2 } from '@/lib/icons'

interface ApprovalListViewProps {
  data: {
    pending: AgentAction[]
    results: ActionResult[]
    isLoading: boolean
    error: string | null
    resultsError: string | null
    needsContact?: NeedsContactItem[]
  }
  onOpen: (actionId: string) => void
  onReload: () => void
  /** Answers for tasks waiting on a contact email; omitted where not wired. */
  contact?: {
    orgSlug: string
    busyTaskId: number | null
    onAnswer: (taskId: number, choice: ContactChoice) => void
  }
}

interface SectionTitleProps {
  icon: LucideIcon
  children: string
}

function SectionTitle({ icon: Icon, children }: SectionTitleProps): JSX.Element {
  return (
    <h3 className={`${SECTION_TITLE} flex items-center gap-1.5`}>
      <Icon size={13} strokeWidth={2} aria-hidden="true" className="shrink-0" />
      {children}
    </h3>
  )
}

function NeedsInputSection({
  items,
  contact,
}: {
  items: NeedsContactItem[]
  contact: NonNullable<ApprovalListViewProps['contact']>
}): JSX.Element {
  return (
    <section id={SECTION_IDS.input} aria-label="Needs your input" className="scroll-mt-4">
      <SectionTitle icon={UserPlus}>Needs your input</SectionTitle>
      <p className={`mt-1 ${MUTED_TEXT}`}>
        The agent couldn&apos;t find a public contact for these sites. It won&apos;t guess one.
      </p>
      <ul className="mt-2 flex flex-col gap-2">
        {items.map(item => (
          <NeedsContactRow
            key={item.taskId}
            orgSlug={contact.orgSlug}
            item={item}
            busy={contact.busyTaskId === item.taskId}
            onAnswer={contact.onAnswer}
          />
        ))}
      </ul>
    </section>
  )
}

function pendingNote(action: AgentAction): string {
  const content = action.content
  if (content?.type === 'email') return `To a contact at ${content.recipientDomain}`
  if (content?.type === 'article') return content.destination ? `On ${content.destination}` : ''
  if (content?.type === 'social') return `Post on ${content.platformLabel}`
  return 'Draft could not be shown'
}

function LoadError({ message, onReload }: { message: string; onReload: () => void }): JSX.Element {
  return (
    <div role="alert" className="flex flex-col items-start gap-3">
      <p className="text-[13px] font-medium text-[var(--cat-ink)]">Couldn&apos;t load approvals</p>
      <p className={MUTED_TEXT}>{message}</p>
      <button type="button" onClick={onReload} className={SECONDARY_BUTTON}>
        Try again
      </button>
    </div>
  )
}

/** The social platform a draft posts to, when it is a post. */
function platformOf(action: AgentAction): string | undefined {
  return action.content?.type === 'social' ? action.content.platform : undefined
}

function DraftRows({
  actions,
  onOpen,
}: {
  actions: AgentAction[]
  onOpen: (id: string) => void
}): JSX.Element {
  return (
    <ul className="-mx-2 mt-1">
      {actions.map(action => (
        <ApprovalRow
          key={action.id}
          row={{
            ...action,
            title: action.task.title,
            note: pendingNote(action),
            platform: platformOf(action),
          }}
          onOpen={onOpen}
        />
      ))}
    </ul>
  )
}

interface PendingSectionProps {
  drafts: AgentAction[]
  onOpen: (id: string) => void
}

/** Drafts the owner still has to decide on, as cards that open the full draft. */
function PendingSection({ drafts, onOpen }: PendingSectionProps): JSX.Element {
  return (
    <section id={SECTION_IDS.approve} aria-label="Waiting for you" className="scroll-mt-4">
      <SectionTitle icon={Inbox}>Waiting for you</SectionTitle>
      {drafts.length === 0 ? (
        <p className={`mt-2 ${MUTED_TEXT}`}>Nothing is waiting for your approval.</p>
      ) : (
        <ul className="mt-2 flex flex-col gap-2">
          {drafts.map(action => (
            <ApprovalCard key={action.id} action={action} onOpen={onOpen} />
          ))}
        </ul>
      )}
    </section>
  )
}

function GoingOutSection({
  actions,
  onOpen,
}: {
  actions: AgentAction[]
  onOpen: (id: string) => void
}): JSX.Element {
  return (
    <section id={SECTION_IDS.goingOut} aria-label="Approved, going out" className="scroll-mt-4">
      <SectionTitle icon={Clock}>Approved, going out</SectionTitle>
      <p className={`mt-1 ${MUTED_TEXT}`}>
        Nothing to do. Each goes out on its day; you can still withdraw one until sending starts.
      </p>
      <DraftRows actions={actions} onOpen={onOpen} />
    </section>
  )
}

interface ResultsSectionProps {
  title: string
  icon: LucideIcon
  id?: string
  hint?: string
  results: ActionResult[]
  onOpen: (id: string) => void
}

function ResultsSection({
  title,
  icon,
  id,
  hint,
  results,
  onOpen,
}: ResultsSectionProps): JSX.Element {
  return (
    <section id={id} aria-label={title} className="scroll-mt-4">
      <SectionTitle icon={icon}>{title}</SectionTitle>
      {hint && <p className={`mt-1 ${MUTED_TEXT}`}>{hint}</p>}
      <ul className="-mx-2 mt-1">
        {results.map(result => (
          <ApprovalRow
            key={result.actionId}
            row={{
              id: result.actionId,
              kind: result.kind,
              state: result.state,
              title: result.taskTitle,
              note: result.failure,
            }}
            onOpen={onOpen}
          />
        ))}
      </ul>
    </section>
  )
}

function isEmpty(data: ApprovalListViewProps['data']): boolean {
  const nothing = data.pending.length === 0 && data.results.length === 0
  return nothing && (data.needsContact ?? []).length === 0 && !data.resultsError
}

/** What already happened: the ones that didn't go out first, then the ones that did. */
function Finished({
  settled,
  onOpen,
}: {
  settled: ActionResult[]
  onOpen: (id: string) => void
}): JSX.Element {
  const { sent, notSent } = splitSettled(settled)
  return (
    <>
      {notSent.length > 0 && (
        <ResultsSection title="Didn't go out" icon={CircleX} results={notSent} onOpen={onOpen} />
      )}
      {sent.length > 0 && (
        <ResultsSection
          title="Sent and published"
          icon={CircleCheck}
          results={sent}
          onOpen={onOpen}
        />
      )}
    </>
  )
}

/** Every action kind on the tab, for the type filters. */
function kindsOf(data: ApprovalListViewProps['data']): string[] {
  return [...data.pending.map(a => a.kind), ...data.results.map(r => r.kind)]
}

interface FilteredProps extends ApprovalListViewProps {
  filter: ApprovalFilter
}

/** The sections for one filter: what needs the owner, what is going out, what happened. */
function ListSections({ data, onOpen, contact, filter }: FilteredProps): JSX.Element {
  // Sites missing a contact are outreach, so they show under All and Outreach emails.
  const needsContact = filter === 'all' || filter === 'email' ? (data.needsContact ?? []) : []
  const pending = data.pending.filter(a => matchesFilter(filter, a.kind))
  const { attention, settled } = splitResults(
    data.results.filter(r => matchesFilter(filter, r.kind)),
  )
  const { toApprove, goingOut } = splitPending(pending)
  return (
    <div className="flex flex-col gap-6">
      <ApprovalSummary items={approvalSummary({ pending, attention, needsContact })} />
      {needsContact.length > 0 && contact && (
        <NeedsInputSection items={needsContact} contact={contact} />
      )}
      {attention.length > 0 && (
        <ResultsSection
          id={SECTION_IDS.check}
          title="Needs your attention"
          icon={TriangleAlert}
          hint="We don't know whether these went out. Check, then record what you found."
          results={attention}
          onOpen={onOpen}
        />
      )}
      <PendingSection drafts={toApprove.flatMap(group => group.actions)} onOpen={onOpen} />
      {goingOut.length > 0 && <GoingOutSection actions={goingOut} onOpen={onOpen} />}
      <Finished settled={settled} onOpen={onOpen} />
      {data.resultsError && (
        <p role="alert" className={MUTED_TEXT}>
          Results couldn&apos;t load: {data.resultsError}
        </p>
      )}
    </div>
  )
}

/** The loaded tab: nothing at all, or the type filters over the sections. */
function ListBody(props: ApprovalListViewProps): JSX.Element {
  const [filter, setFilter] = useState<ApprovalFilter>('all')
  if (isEmpty(props.data)) return <ApprovalsEmpty />
  return (
    <>
      <ApprovalsOverview pending={props.data.pending} results={props.data.results} />
      <ApprovalFilters
        options={filterOptions(kindsOf(props.data))}
        value={filter}
        onChange={setFilter}
      />
      <ListSections {...props} filter={filter} />
    </>
  )
}

function ListState(props: ApprovalListViewProps): JSX.Element {
  const { data, onReload } = props
  if (data.isLoading) {
    return (
      <p role="status" className="flex items-center gap-2 text-[13px] text-[var(--cat-ink-3)]">
        <Loader2 size={14} className="cat-agent-spin" aria-hidden="true" /> Loading approvals…
      </p>
    )
  }
  if (data.error) return <LoadError message={data.error} onReload={onReload} />
  return <ListBody {...props} />
}

/** The Approvals tab: its header, then owner input, unknown outcomes, drafts and results. */
export function ApprovalListView(props: ApprovalListViewProps): JSX.Element {
  const { data } = props
  const loaded = !data.isLoading && !data.error
  return (
    <div className="flex flex-col gap-5">
      <ApprovalsHeader waiting={loaded ? awaitingCount(data.pending) : null} />
      <ListState {...props} />
    </div>
  )
}
