'use client'

import { useState } from 'react'

import { thoughtFor, usedTools } from '@/features/catalyst/components/agent-page/reply-meta'
import { ReplySteps } from '@/features/catalyst/components/agent-page/ReplySteps'
import type { AgentChatMessage } from '@/lib/api/agent-mode-chat'
import { ChevronDown } from '@/lib/icons'

const META = 'text-[13px] text-[var(--cat-ink-3)]'

interface ReplyHeaderProps {
  message: AgentChatMessage
}

/**
 * One quiet line above a reply: how long the agent thought and what it used. When it
 * used tools the line opens a note listing each one; otherwise it is plain text.
 */
export function ReplyHeader({ message }: ReplyHeaderProps): JSX.Element | null {
  const [open, setOpen] = useState(false)
  const thought = thoughtFor(message.durationMs)
  const steps = message.steps
  if (!thought && steps.length === 0) return null
  if (steps.length === 0) return <p className={`${META} mb-2`}>{thought}</p>
  const used = usedTools(steps.length, message.stats)
  return (
    <div className="mb-2.5 flex flex-col gap-2">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(now => !now)}
        className={`${META} flex items-center gap-1 self-start rounded-sm text-left hover:text-[var(--cat-ink)] focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none`}
      >
        <span>
          {thought ? `${thought} · ${used.charAt(0).toLowerCase()}${used.slice(1)}` : used}
        </span>
        <ChevronDown
          size={13}
          strokeWidth={2}
          aria-hidden
          className={`shrink-0 transition-transform duration-150 motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {open && <ReplySteps steps={steps} thought={thought} />}
    </div>
  )
}
