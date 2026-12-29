'use client'

import { useMemo, useState } from 'react'

import {
  brainStats,
  emphasised,
  type Flag,
} from '@/features/catalyst/components/agent-page/brain/brain-model'
import { BrainDetail } from '@/features/catalyst/components/agent-page/brain/BrainDetail'
import { BrainMap } from '@/features/catalyst/components/agent-page/brain/BrainMap'
import { BrainToolbar } from '@/features/catalyst/components/agent-page/brain/BrainToolbar'
import { useAgentBrain } from '@/hooks/useAgentBrain'
import type { AgentBrain } from '@/lib/api/agent-mode-brain'

interface BrainPanelProps {
  orgSlug: string
}

/** The detail pane's width, kept free beside the map so an item can be scrolled out from under it. */
const DETAIL_WIDTH = 360
const FRAME =
  'relative flex h-[calc(100dvh-11.5rem)] min-h-[420px] flex-col overflow-hidden rounded-md border border-[var(--cat-border)]'

function Summary({ brain }: { brain: AgentBrain }): JSX.Element {
  const stats = brainStats(brain)
  const needs =
    stats.needsYou === 0
      ? 'Nothing needs you.'
      : `${String(stats.needsYou)} ${stats.needsYou === 1 ? 'item needs' : 'items need'} you.`
  return (
    <p className="mb-3 text-[13px] leading-snug text-[var(--cat-ink-2)]">
      What the Agent knows about your brand and what it does with it. It keeps learning from what
      you tell it in chat and from the reasons you give when you reject a draft. Pick an item to see
      what it is given and to teach it more.{' '}
      <span className="font-semibold text-[var(--cat-ink)]">{needs}</span>
    </p>
  )
}

function LoadedBrain({ brain }: { brain: AgentBrain }): JSX.Element {
  const [search, setSearch] = useState('')
  const [flags, setFlags] = useState<Flag[]>([])
  const [selected, setSelected] = useState<string | null>(null)
  const stats = useMemo(() => brainStats(brain), [brain])
  const emphasis = useMemo(
    () => emphasised({ brain, selected, term: search, flags }),
    [brain, selected, search, flags],
  )
  const node = brain.nodes.find(item => item.id === selected) ?? null
  return (
    <>
      <Summary brain={brain} />
      <div className={FRAME}>
        <BrainToolbar
          stats={stats}
          alwaysLoaded={brain.alwaysLoaded}
          search={search}
          onSearch={setSearch}
          flags={flags}
          onFlags={setFlags}
        />
        <div className="relative min-h-0 flex-1">
          <BrainMap
            brain={brain}
            emphasis={emphasis}
            selected={node ? node.id : null}
            onSelect={setSelected}
            roomRight={node ? DETAIL_WIDTH : 0}
          />
          {node && <BrainDetail brain={brain} node={node} onSelect={setSelected} />}
        </div>
      </div>
    </>
  )
}

/**
 * The Agent's brain: one map of what it runs, can do, is always told and can read,
 * with what needs the owner flagged and one place to fix each thing.
 */
export function BrainPanel({ orgSlug }: BrainPanelProps): JSX.Element {
  const { brain, loading, error, retry } = useAgentBrain(orgSlug)
  if (brain) return <LoadedBrain brain={brain} />
  if (loading) {
    return (
      <div
        role="status"
        aria-label="Loading the brain"
        className={`${FRAME} animate-pulse bg-[var(--cat-hover)] motion-reduce:animate-none`}
      />
    )
  }
  return (
    <div className="rounded-md border border-[var(--cat-border)] px-4 py-6 text-center">
      <p className="text-[13px] text-[var(--cat-ink)]">{error ?? 'The brain did not load.'}</p>
      <button
        type="button"
        onClick={retry}
        className="mt-3 inline-flex h-[34px] items-center rounded-md border border-[var(--cat-border)] px-3 text-[13px] font-medium text-[var(--cat-ink)] hover:bg-[var(--cat-hover)]"
      >
        Try again
      </button>
    </div>
  )
}
