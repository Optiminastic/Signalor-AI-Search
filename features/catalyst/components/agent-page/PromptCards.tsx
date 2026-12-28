'use client'

import Link from 'next/link'

import { useAgentUi } from '@/features/catalyst/components/agent-page/AgentUiContext'
import { TAB_ICONS } from '@/features/catalyst/components/agent-page/BoardTabs'
import { ConnectPromptCard } from '@/features/catalyst/components/agent-page/ConnectPromptCard'
import {
  promptsToShow,
  shortcutTarget,
} from '@/features/catalyst/components/agent-page/prompt-cards'
import {
  BUTTON_ICON,
  PROMPT_BUTTON,
  PROMPT_CARD,
  PROMPT_ICON,
  PROMPT_TEXT,
  PROMPT_TITLE,
} from '@/features/catalyst/components/agent-page/prompt-styles'
import { ToolText } from '@/features/catalyst/components/agent-page/ToolText'
import type { OwnerPrompt, QuestionPrompt, ShortcutPrompt } from '@/lib/api/agent-mode-cards'
import { ArrowRight, ArrowUpRight, Compass, CornerDownRight, HelpCircle } from '@/lib/icons'

interface PromptCardsProps {
  prompts: OwnerPrompt[]
  /** True for the newest reply: only its question can still be answered. */
  latest: boolean
  /** The owner's question this reply answered. */
  asked: string | null
}

/** A button to the one screen where the owner's next step is, with that screen's own icon. */
function ShortcutCard({ prompt }: { prompt: ShortcutPrompt }): JSX.Element | null {
  const { orgSlug, setTab } = useAgentUi()
  const target = shortcutTarget(prompt, orgSlug)
  if (!target) return null
  const Icon = 'tab' in target ? TAB_ICONS[target.tab] : Compass
  return (
    <div className={PROMPT_CARD}>
      <span className={PROMPT_ICON}>
        <Icon size={16} strokeWidth={2} aria-hidden />
      </span>
      <span className="min-w-0 flex-1 basis-48">
        <span className={PROMPT_TITLE}>{prompt.label}</span>
        <span className={PROMPT_TEXT}>{prompt.text || 'Your next step is here.'}</span>
      </span>
      {'tab' in target ? (
        <button type="button" onClick={() => setTab(target.tab)} className={PROMPT_BUTTON}>
          Open
          <ArrowRight {...BUTTON_ICON} />
        </button>
      ) : (
        <Link href={target.href} className={PROMPT_BUTTON}>
          Open
          <ArrowUpRight {...BUTTON_ICON} />
        </Link>
      )}
    </div>
  )
}

interface QuestionCardProps {
  prompt: QuestionPrompt
  latest: boolean
}

/** The Agent's question with its choices; a click sends that choice as the next message. */
function QuestionCard({ prompt, latest }: QuestionCardProps): JSX.Element {
  const { ask } = useAgentUi()
  const open = latest && ask !== null
  return (
    <div role="group" aria-label={prompt.text} className="flex flex-col gap-2">
      <p className="flex items-center gap-1.5 text-[12px] text-[var(--cat-ink-3)]">
        <HelpCircle size={13} strokeWidth={2} aria-hidden className="shrink-0" />
        Pick one to answer
      </p>
      <QuestionOptions prompt={prompt} open={open} />
    </div>
  )
}

interface QuestionOptionsProps {
  prompt: QuestionPrompt
  /** False once the conversation moved on, or for someone who can only read. */
  open: boolean
}

function QuestionOptions({ prompt, open }: QuestionOptionsProps): JSX.Element {
  const { ask } = useAgentUi()
  return (
    <div className="flex flex-wrap gap-2">
      {prompt.options.map(option => (
        <button
          key={option}
          type="button"
          disabled={!open}
          onClick={() => ask?.(option)}
          className={PROMPT_BUTTON}
        >
          <CornerDownRight {...BUTTON_ICON} className="text-[var(--cat-ink-3)]" />
          <ToolText>{option}</ToolText>
        </button>
      ))}
    </div>
  )
}

/** What the Agent put under a reply for the owner to act on, without leaving the chat. */
export function PromptCards({ prompts, latest, asked }: PromptCardsProps): JSX.Element | null {
  const shown = promptsToShow(prompts)
  if (shown.length === 0) return null
  return (
    <div className="mt-3 flex flex-col gap-2">
      {shown.map(prompt => {
        if (prompt.kind === 'connect') {
          return <ConnectPromptCard key={`c:${prompt.tool}`} prompt={prompt} asked={asked} />
        }
        if (prompt.kind === 'shortcut') {
          return <ShortcutCard key={`s:${prompt.target}:${prompt.key}`} prompt={prompt} />
        }
        return <QuestionCard key="question" prompt={prompt} latest={latest} />
      })}
    </div>
  )
}
