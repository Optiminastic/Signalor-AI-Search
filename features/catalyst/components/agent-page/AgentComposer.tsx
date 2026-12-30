'use client'

import { ArrowUp, Brain, Globe } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'

import { VIEWER_NOTE } from '@/features/catalyst/agent-access'
import { useAgentAccess } from '@/features/catalyst/components/agent-page/AgentUiContext'
import { ComposerStatus } from '@/features/catalyst/components/agent-page/ComposerStatus'
import { ComposerToggle } from '@/features/catalyst/components/agent-page/ComposerToggle'
import { ConnectToolsButton } from '@/features/catalyst/components/agent-page/tools/ConnectToolsButton'
import { DEFAULT_TURN, type ChatTurnOptions } from '@/lib/api/agent-mode-chat'

interface AgentComposerProps {
  orgSlug: string
  onSend: (message: string, turn?: ChatTurnOptions) => void
  /** True while a reply is being written. */
  disabled: boolean
}

/** The box grows with the message up to this height, then scrolls. */
const MAX_INPUT_PX = 200
const PLACEHOLDER = 'Ask about your visibility, prompts or plan'
const PLACEHOLDER_BUSY = 'The Agent is replying…'
/** The soft tray: the status line sits on it, and the white message box sits inside it. */
// The soft-border tone: a light grey tray in light mode, barely lighter than the box in dark.
const TRAY = 'w-full rounded-[20px] bg-[var(--cat-border-soft)] p-1'
const BOX =
  'rounded-2xl border border-[var(--cat-border)] bg-[var(--cat-card)] px-3.5 pt-3 pb-2.5 shadow-[0_1px_2px_rgba(16,24,40,.05)] transition-[border-color,box-shadow] duration-150 focus-within:border-[var(--cat-ink-3)] focus-within:shadow-[0_2px_10px_rgba(16,24,40,.07)]'
const SEND =
  'grid size-8 shrink-0 place-items-center rounded-full transition-[background-color,color,transform] duration-150 focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--cat-card)] focus-visible:outline-none'
const SEND_READY = `${SEND} bg-primary-strong text-white hover:bg-primary active:scale-95`
// Always the brand colour, like the one accent on the screen; paler until there is something to send.
const SEND_IDLE = `${SEND} bg-primary-strong/35 text-white`

interface SendRowProps {
  orgSlug: string
  canSend: boolean
  turn: ChatTurnOptions
  onTurn: (turn: ChatTurnOptions) => void
}

function SendRow({ orgSlug, canSend, turn, onTurn }: SendRowProps): JSX.Element {
  const ownsBrand = useAgentAccess() === 'owner'
  return (
    <div className="mt-1.5 flex items-center justify-between gap-2">
      <span className="flex min-w-0 items-center gap-0.5">
        {/* Connecting a tool is the owner's to do. */}
        {ownsBrand && <ConnectToolsButton orgSlug={orgSlug} />}
        <ComposerToggle
          label="Think"
          icon={Brain}
          on={turn.think}
          onChange={think => onTurn({ ...turn, think })}
          hint="Use the strongest model for harder questions (slower)."
        />
        <ComposerToggle
          label="Search"
          icon={Globe}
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

function placeholderFor(viewing: boolean, busy: boolean): string {
  if (viewing) return VIEWER_NOTE
  return busy ? PLACEHOLDER_BUSY : PLACEHOLDER
}

/** Fits the textarea to its text, so a long message is readable while it is written. */
function useAutoGrow(value: string): React.RefObject<HTMLTextAreaElement | null> {
  const ref = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    const box = ref.current
    if (!box) return
    box.style.height = 'auto'
    box.style.height = `${String(Math.min(box.scrollHeight, MAX_INPUT_PX))}px`
  }, [value])
  return ref
}

/** The message box. Enter sends, Shift+Enter adds a new line. */
export function AgentComposer({ orgSlug, onSend, disabled }: AgentComposerProps): JSX.Element {
  const [value, setValue] = useState('')
  const [turn, setTurn] = useState<ChatTurnOptions>(DEFAULT_TURN)
  const input = useAutoGrow(value)
  const viewing = useAgentAccess() === 'viewer'
  const canSend = value.trim().length > 0 && !disabled && !viewing

  function submit(event?: FormEvent): void {
    event?.preventDefault()
    if (!canSend) return
    onSend(value.trim(), turn)
    setValue('')
    // Keep typing without reaching for the mouse.
    input.current?.focus()
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>): void {
    // Enter while an IME is composing picks a word; it must not send.
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      submit()
    }
  }

  return (
    <form onSubmit={submit} className={TRAY}>
      <ComposerStatus orgSlug={orgSlug} />
      <div className={BOX}>
        <textarea
          ref={input}
          rows={1}
          value={value}
          onChange={e => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          disabled={viewing}
          placeholder={placeholderFor(viewing, disabled)}
          aria-label="Message the Signalor.ai Agent"
          className="block min-h-[44px] w-full resize-none bg-transparent text-[14px] leading-[1.55] text-[var(--cat-ink)] outline-none placeholder:text-[var(--cat-ink-3)]"
        />
        <SendRow orgSlug={orgSlug} canSend={canSend} turn={turn} onTurn={setTurn} />
      </div>
    </form>
  )
}
