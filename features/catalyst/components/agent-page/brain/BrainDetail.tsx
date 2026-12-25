'use client'

import { ArrowUpRight, MessageCircle, X } from 'lucide-react'
import Link from 'next/link'

import { MemoryNotes } from '@/features/catalyst/components/agent-page/AgentMemoryMenu'
import { useAgentUi } from '@/features/catalyst/components/agent-page/AgentUiContext'
import { boardTabFrom } from '@/features/catalyst/components/agent-page/BoardTabs'
import {
  edgeWords,
  FLAG_LOOK,
  formatDay,
  KIND_LOOK,
} from '@/features/catalyst/components/agent-page/brain/brain-look'
import {
  askAbout,
  linksOf,
  shareUsed,
} from '@/features/catalyst/components/agent-page/brain/brain-model'
import { TickBar } from '@/features/catalyst/components/brands/BrandBits'
import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import type { AgentBrain, BrainEdge, BrainNode } from '@/lib/api/agent-mode-brain'

interface BrainDetailProps {
  brain: AgentBrain
  node: BrainNode
  onSelect: (id: string | null) => void
}

const SECTION = 'border-t border-[var(--cat-border-soft)] px-4 py-3.5'
const SECTION_TITLE =
  'mb-2 text-[10.5px] font-semibold tracking-[0.08em] text-[var(--cat-ink-3)] uppercase'
const SECONDARY =
  'inline-flex h-[34px] items-center gap-1.5 rounded-md border border-[var(--cat-border)] bg-[var(--cat-card)] px-3 text-[13px] font-medium text-[var(--cat-ink)] transition-colors hover:bg-[var(--cat-hover)] focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none'
const PERCENT = 100
const PREFERENCES_ID = 'core:memory'

function Header({ node, onClose }: { node: BrainNode; onClose: () => void }): JSX.Element {
  const look = KIND_LOOK[node.kind]
  const Icon = look.icon
  return (
    <div className="flex items-start gap-3 px-4 pt-4 pb-3.5">
      <span
        aria-hidden
        className="grid size-8 shrink-0 place-items-center rounded-md bg-[var(--cat-hover)] text-[var(--cat-ink-2)]"
      >
        <Icon size={16} strokeWidth={1.9} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[11.5px] text-[var(--cat-ink-3)]">{look.one}</p>
        <h3 className="text-[15px] leading-snug font-semibold text-[var(--cat-ink)]">
          {node.title}
        </h3>
        <p className="mt-1 text-[12.5px] leading-snug text-[var(--cat-ink-2)]">
          {node.description}
        </p>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close details"
        className="grid size-7 shrink-0 place-items-center rounded-md text-[var(--cat-ink-3)] hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)] focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none"
      >
        <X size={15} />
      </button>
    </div>
  )
}

/** What is wrong with the item and what to do, when something is. */
function StatusNote({ node }: { node: BrainNode }): JSX.Element | null {
  if (node.status === 'ok') return null
  const look = FLAG_LOOK[node.status]
  const Icon = look.icon
  return (
    <div className="mx-4 mb-3.5 flex items-start gap-2 rounded-md border border-[var(--cat-border)] bg-[var(--cat-hover)] px-3 py-2.5">
      <Icon
        size={14}
        strokeWidth={2}
        aria-hidden="true"
        className="mt-0.5 shrink-0 text-[var(--cat-ink-2)]"
      />
      <p className="text-[12.5px] leading-snug text-[var(--cat-ink)]">
        <span className="font-semibold">{look.label}.</span> {node.statusNote}
      </p>
    </div>
  )
}

/** Where the owner acts on the item: its dashboard page, its board tab, or the tools menu. */
function LinkAction({ node }: { node: BrainNode }): JSX.Element | null {
  const { orgSlug, setTab, setToolsOpen, closePanel } = useAgentUi()
  const link = node.link
  if (!link) return null
  if (link.type === 'memory') {
    // The brand's parts come from the brand profile, which has its own page.
    if (node.kind !== 'brand') return null
    return (
      <Link href={`/dashboard/${orgSlug}/brand-profile`} className={SECONDARY}>
        Open brand profile <ArrowUpRight size={14} aria-hidden="true" />
      </Link>
    )
  }
  if (link.type === 'page') {
    const href = `/dashboard/${orgSlug}${link.target ? `/${link.target}` : ''}`
    return (
      <Link href={href} className={SECONDARY}>
        Open in dashboard <ArrowUpRight size={14} aria-hidden="true" />
      </Link>
    )
  }
  const tab = link.type === 'tab' ? boardTabFrom(link.target) : undefined
  const open = (): void => {
    if (tab) return setTab(tab)
    closePanel()
    setToolsOpen(true)
  }
  if (link.type === 'tab' && !tab) return null
  return (
    <button type="button" onClick={open} className={SECONDARY}>
      {tab ? 'Open Runs' : 'Connect tools'}
    </button>
  )
}

function Actions({ node }: { node: BrainNode }): JSX.Element {
  const { ask, closePanel } = useAgentUi()
  const send = (): void => {
    if (!ask) return
    ask(askAbout(node))
    closePanel()
  }
  return (
    <div className="flex flex-wrap items-center gap-2 px-4 pb-4">
      <PrimaryButton
        icon={MessageCircle}
        onClick={send}
        disabled={!ask}
        title={ask ? undefined : 'You can read this account but not send messages.'}
      >
        Ask the Agent
      </PrimaryButton>
      <LinkAction node={node} />
    </div>
  )
}

function Facts({ node }: { node: BrainNode }): JSX.Element | null {
  const facts = [
    ...node.facts,
    ...(node.updated ? [{ label: 'Last changed', value: formatDay(node.updated) }] : []),
  ]
  if (facts.length === 0 && !node.size) return null
  return (
    <div className={SECTION}>
      {node.size && (
        <div className="mb-3">
          <p className="mb-1.5 flex items-baseline justify-between text-[12.5px] text-[var(--cat-ink-2)]">
            Used
            <span className="font-semibold text-[var(--cat-ink)] tabular-nums">
              {node.size.used.toLocaleString()} of {node.size.cap.toLocaleString()} {node.size.unit}
            </span>
          </p>
          <TickBar value={shareUsed(node.size) * PERCENT} showValue={false} ticks={40} />
        </div>
      )}
      <dl className="space-y-1.5">
        {facts.map(fact => (
          <div key={fact.label} className="flex items-baseline justify-between gap-4 text-[12.5px]">
            <dt className="text-[var(--cat-ink-2)]">{fact.label}</dt>
            <dd className="text-right font-semibold text-[var(--cat-ink)]">{fact.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

/** The exact text the Agent is given for this item, so the owner sees what it sees. */
function GivenText({ node }: { node: BrainNode }): JSX.Element | null {
  // "Your preferences" is only its notes, which the editor above already lists.
  if (!node.text || node.id === PREFERENCES_ID) return null
  return (
    <div className={SECTION}>
      <p className={SECTION_TITLE}>
        {node.kind === 'skill' ? 'Its tools' : 'What the Agent is given'}
      </p>
      <pre className="max-h-72 overflow-auto rounded-md bg-[var(--cat-hover)] p-3 font-mono text-[11.5px] leading-relaxed break-words whitespace-pre-wrap text-[var(--cat-ink)]">
        {node.text}
      </pre>
    </div>
  )
}

interface LinkListProps {
  title: string
  edges: BrainEdge[]
  end: 'from' | 'to'
  brain: AgentBrain
  onSelect: (id: string) => void
}

function LinkList({ title, edges, end, brain, onSelect }: LinkListProps): JSX.Element | null {
  if (edges.length === 0) return null
  const byId = new Map(brain.nodes.map(item => [item.id, item]))
  return (
    <div className={SECTION}>
      <p className={SECTION_TITLE}>
        {title} ({edges.length})
      </p>
      <ul className="-mx-1.5">
        {edges.map(edge => {
          const other = byId.get(edge[end])
          if (!other) return null
          const Icon = KIND_LOOK[other.kind].icon
          return (
            <li key={`${edge.from}>${edge.to}>${edge.kind}`}>
              <button
                type="button"
                onClick={() => onSelect(other.id)}
                className="flex h-8 w-full items-center gap-2 rounded-md px-1.5 text-left text-[12.5px] text-[var(--cat-ink)] hover:bg-[var(--cat-hover)] focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none focus-visible:ring-inset"
              >
                <Icon size={13} aria-hidden="true" className="shrink-0 text-[var(--cat-ink-3)]" />
                <span className="min-w-0 flex-1 truncate">{other.title}</span>
                <span className="shrink-0 text-[11.5px] text-[var(--cat-ink-3)]">
                  {edgeWords(edge.kind, end === 'to' ? 'out' : 'back')}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/**
 * What the owner taught the Agent about this item, edited in place: suggestions to
 * keep or dismiss, the kept notes, and a box to add one. The same notes as the top
 * bar's Memory menu, narrowed to this item's topic.
 */
function MemoryEditor({ node }: { node: BrainNode }): JSX.Element | null {
  const { orgSlug, access } = useAgentUi()
  if (node.link?.type !== 'memory' || access === 'viewer') return null
  return (
    <div className={`${SECTION} px-1`}>
      <p className={`${SECTION_TITLE} px-3`}>What you taught it</p>
      <div className="flex max-h-80 flex-col">
        <MemoryNotes orgSlug={orgSlug} topic={node.link.target || undefined} />
      </div>
    </div>
  )
}

/** One item of the brain: what it is, what is wrong with it, what the Agent is given, and its links. */
export function BrainDetail({ brain, node, onSelect }: BrainDetailProps): JSX.Element {
  const { incoming, outgoing } = linksOf(brain.edges, node.id)
  return (
    <aside
      aria-label={`${node.title} details`}
      className="absolute inset-y-0 right-0 z-10 w-full overflow-y-auto border-l border-[var(--cat-border)] bg-[var(--cat-card)] shadow-[-8px_0_24px_rgba(16,24,40,.06)] sm:w-[360px]"
    >
      <Header node={node} onClose={() => onSelect(null)} />
      <StatusNote node={node} />
      <Actions node={node} />
      <Facts node={node} />
      <MemoryEditor node={node} />
      <GivenText node={node} />
      <LinkList title="Uses" edges={outgoing} end="to" brain={brain} onSelect={onSelect} />
      <LinkList title="Used by" edges={incoming} end="from" brain={brain} onSelect={onSelect} />
    </aside>
  )
}
