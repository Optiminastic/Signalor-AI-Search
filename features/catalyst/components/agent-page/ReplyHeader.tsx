'use client'

import { useState } from 'react'

import { thoughtFor, usedTools } from '@/features/catalyst/components/agent-page/reply-meta'
import { ReplySteps } from '@/features/catalyst/components/agent-page/ReplySteps'
import type { AgentChatMessage } from '@/lib/api/agent-mode-chat'
import { Brain, ChevronRight, DraftingCompass } from '@/lib/icons'

const META_ROW = 'flex items-center gap-2 text-[12.5px] text-[var(--cat-ink-3)]'

interface ReplyHeaderProps {
  message: AgentChatMessage
}

/** "Thought for 14s" and "Used 4 tools"; the tools line opens the list of what it did. */
export function ReplyHeader({ message }: ReplyHeaderProps): JSX.Element | null {
  const [open, setOpen] = useState(false)
  const thought = thoughtFor(message.durationMs)
  const steps = message.steps
  if (!thought && steps.length === 0) return null
  return (
    <div className="mb-2 flex flex-col gap-1.5">
      {thought && (
        <p className={META_ROW}>
          <Brain size={14} strokeWidth={1.8} aria-hidden className="shrink-0" /> {thought}
        </p>
      )}
      {steps.length > 0 && (
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(o => !o)}
          className={`${META_ROW} self-start rounded-sm hover:text-[var(--cat-ink)] focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none`}
        >
          <DraftingCompass size={14} strokeWidth={1.8} aria-hidden className="shrink-0" />
          {usedTools(steps.length, message.stats)}
          <ChevronRight
            size={12}
            strokeWidth={2.2}
            aria-hidden
            className={`transition-transform ${open ? 'rotate-90' : ''}`}
          />
        </button>
      )}
      {open && <ReplySteps steps={steps} />}
    </div>
  )
}
