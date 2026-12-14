'use client'

import { useState, type FormEvent, type KeyboardEvent } from 'react'

import { ComposerStatus } from '@/features/catalyst/components/agent-page/ComposerStatus'
import { ComposerToggle } from '@/features/catalyst/components/agent-page/ComposerToggle'
import { ConnectToolsButton } from '@/features/catalyst/components/agent-page/tools/ConnectToolsButton'
import { DEFAULT_TURN, type ChatTurnOptions } from '@/lib/api/agent-mode-chat'
import { ArrowUp, Brain, Search } from '@/lib/icons'

interface AgentComposerProps {
  orgSlug: string
  onSend: (message: string, turn?: ChatTurnOptions) => void
  /** True while a reply is being written. */
  disabled: boolean
}

const SEND_READY = 'auth-cta-btn grid size-8 place-items-center rounded-full text-white'
const SEND_IDLE =
  'grid size-8 place-items-center rounded-full bg-[var(--cat-track)] text-[var(--cat-ink-3)]'

interface SendRowProps {
  orgSlug: string
  canSend: boolean
  turn: ChatTurnOptions
  onTurn: (turn: ChatTurnOptions) => void
}

function SendRow({ orgSlug, canSend, turn, onTurn }: SendRowProps): JSX.Element {
  return (
    <div className="mt-1 flex items-center justify-between gap-2">
      <span className="flex min-w-0 items-center gap-1">
        <ConnectToolsButton orgSlug={orgSlug} />
        <ComposerToggle
          label="Think"
          icon={Brain}
          on={turn.think}
          onChange={think => onTurn({ ...turn, think })}
          hint="Use the strongest model for harder questions (slower)."
        />
        <ComposerToggle
          label="Search"
          icon={Search}
          on={turn.search}
          onChange={search => onTurn({ ...turn, search })}
          hint="Let the agent search the web for current information."
        />
      </span>
      <button
        type="submit"
        disabled={!canSend}
        aria-label="Send message"
        className={canSend ? SEND_READY : SEND_IDLE}
      >
        <ArrowUp size={16} strokeWidth={2.2} />
      </button>
    </div>
  )
}

/** The message box. Enter sends, Shift+Enter adds a new line. */
export function AgentComposer({ orgSlug, onSend, disabled }: AgentComposerProps): JSX.Element {
  const [value, setValue] = useState('')
  const [turn, setTurn] = useState<ChatTurnOptions>(DEFAULT_TURN)
  const canSend = value.trim().length > 0 && !disabled

  function submit(event?: FormEvent): void {
    event?.preventDefault()
    if (!canSend) return
    onSend(value.trim(), turn)
    setValue('')
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      submit()
    }
  }

  return (
    <div className="w-full rounded-[22px] bg-[var(--cat-hover)] p-1">
      <ComposerStatus orgSlug={orgSlug} />
      <form
        onSubmit={submit}
        className="cat-card-edge w-full rounded-[18px] border border-[var(--cat-card-border)] bg-[var(--cat-card)] px-4 pt-3 pb-2.5 shadow-[0_1px_2px_rgba(16,24,40,.05)] focus-within:ring-2 focus-within:ring-[#e04a3d]/40"
      >
        <textarea
          rows={2}
          value={value}
          onChange={e => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Do anything…"
          aria-label="Message the SignalorAI Agent"
          className="max-h-40 w-full resize-none bg-transparent text-[14px] text-[var(--cat-ink)] outline-none placeholder:text-[var(--cat-ink-3)]"
        />
        <SendRow orgSlug={orgSlug} canSend={canSend} turn={turn} onTurn={setTurn} />
      </form>
    </div>
  )
}
