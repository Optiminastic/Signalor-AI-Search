'use client'

import { BorderBeam } from 'border-beam'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { Suspense } from 'react'

import { agentHrefFrom, originFromLocation } from '@/features/catalyst/agent-origin'
import { CONTROL_RING } from '@/features/catalyst/components/control-styles'
import { useBrandPath } from '@/hooks/useBrandPath'
import { Sparkles } from '@/lib/icons'

/** Matches the button's `rounded-md` (~8px) so the beam hugs the edge. */
const BEAM_RADIUS = 8

interface AgentLinkProps {
  href: string
}

function AgentLink({ href }: AgentLinkProps): JSX.Element {
  return (
    <Link
      href={href}
      aria-label="Open the Signalor.ai Agent"
      className={`bg-background-primary-default hover:bg-background-secondary-default inline-flex h-[34px] w-full items-center justify-center gap-2 rounded-md px-3 text-[13px] font-medium text-[var(--cat-ink)] transition-colors ${CONTROL_RING}`}
    >
      <Sparkles size={16} strokeWidth={1.9} className="text-primary-ink" />
      <span className="hidden sm:inline">Agent</span>
    </Link>
  )
}

/** The Agent link that remembers the page (and the open prompt or competitor) it was clicked on. */
function AgentLinkFromPage({ href }: AgentLinkProps): JSX.Element {
  const origin = originFromLocation(usePathname(), useSearchParams())
  return <AgentLink href={agentHrefFrom(href, origin)} />
}

/**
 * Topbar button that opens the full-page Signalor.ai Agent for the current brand,
 * ringed by an animated border beam (`border-beam` disables its own animation
 * under `prefers-reduced-motion`). It tells the Agent which page it was opened
 * from, so "why is this low?" means the page the owner was looking at.
 */
export function AgentChatTrigger(): JSX.Element {
  const href = useBrandPath()('agent-mode')

  return (
    <BorderBeam
      active
      borderRadius={BEAM_RADIUS}
      size="sm"
      theme="auto"
      className="inline-flex w-fit min-w-0 shrink-0 flex-col items-stretch overflow-visible! leading-none"
    >
      {/* Reading the query string suspends during prerender; the plain link stands in. */}
      <Suspense fallback={<AgentLink href={href} />}>
        <AgentLinkFromPage href={href} />
      </Suspense>
    </BorderBeam>
  )
}
