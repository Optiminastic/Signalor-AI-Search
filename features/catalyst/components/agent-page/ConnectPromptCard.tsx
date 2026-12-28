'use client'

import { useState } from 'react'

import {
  useAgentAccess,
  useAgentUi,
} from '@/features/catalyst/components/agent-page/AgentUiContext'
import {
  dashboardIntegrationsHref,
  toolLogo,
} from '@/features/catalyst/components/agent-page/prompt-cards'
import {
  BUTTON_ICON,
  PROMPT_BUTTON,
  PROMPT_CARD,
  PROMPT_ICON,
  PROMPT_LOGO,
  PROMPT_QUIET,
  PROMPT_TEXT,
  PROMPT_TITLE,
} from '@/features/catalyst/components/agent-page/prompt-styles'
import { ToolText } from '@/features/catalyst/components/agent-page/ToolText'
import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { useMoreApps } from '@/hooks/useMoreApps'
import type { ConnectPrompt } from '@/lib/api/agent-mode-cards'
import { Check, Link2, Plug, RotateCw } from '@/lib/icons'

/** After the sign-in opens in another tab, look this often for the connection to land. */
const WAITING_REFRESH_MS = 4_000
const LOGO_PX = 18

interface ConnectPromptCardProps {
  prompt: ConnectPrompt
  /** The owner's question this reply answered, to ask again once the tool is connected. */
  asked: string | null
}

interface AppConnectProps extends ConnectPromptCardProps {
  canConnect: boolean
}

/** Connected: say so, and offer the question again now that the Agent can answer it. */
function Connected({ asked }: { asked: string | null }): JSX.Element {
  const { ask } = useAgentUi()
  return (
    <>
      <span className="text-success inline-flex shrink-0 items-center gap-1 text-[12.5px] font-medium">
        <Check size={14} strokeWidth={2.6} aria-hidden />
        Connected
      </span>
      {ask && asked && (
        <button type="button" onClick={() => ask(asked)} className={PROMPT_BUTTON}>
          <RotateCw {...BUTTON_ICON} />
          Ask again
        </button>
      )}
    </>
  )
}

function connectLabel(busy: boolean, started: boolean): string {
  if (busy) return 'Opening…'
  return started ? 'Open sign-in again' : 'Connect'
}

/** One app with its own sign-in: opens it in a new tab and watches for the connection. */
function AppConnect({ prompt, asked, canConnect }: AppConnectProps): JSX.Element {
  const { orgSlug } = useAgentUi()
  const [started, setStarted] = useState(false)
  const apps = useMoreApps(orgSlug, {
    newTab: true,
    pollMs: started ? WAITING_REFRESH_MS : undefined,
  })
  const connected = apps.apps.some(app => app.slug === prompt.tool && app.connected)
  if (connected) return <Connected asked={asked} />
  if (!canConnect) return <span className={PROMPT_QUIET}>Only the owner can connect it</span>
  const busy = apps.busyApp === prompt.tool
  const start = (): void => {
    setStarted(true)
    apps.connect(prompt.tool)
  }
  return (
    <>
      <PrimaryButton
        icon={Plug}
        disabled={busy}
        onClick={start}
        aria-label={`Connect ${prompt.name}`}
      >
        {connectLabel(busy, started)}
      </PrimaryButton>
      {/* Only after a click: a list that could not load is not the owner's problem to read. */}
      {started && apps.error && (
        <p role="alert" className="basis-full text-[12px] text-[var(--cat-ink-2)]">
          {apps.error}
        </p>
      )}
    </>
  )
}

/** A tool connected on a screen of ours: take the owner there. */
function PlaceConnect({ prompt }: { prompt: ConnectPrompt }): JSX.Element {
  const { orgSlug, setTab } = useAgentUi()
  // A plain navigation for the dashboard's page: no router hook, so the card also renders
  // outside the app shell (tests, previews).
  const open = (): void => {
    if (prompt.via === 'dashboard') window.location.assign(dashboardIntegrationsHref(orgSlug))
    else setTab('integrations')
  }
  return (
    <PrimaryButton icon={Link2} onClick={open} aria-label={`Connect ${prompt.name}`}>
      Connect
    </PrimaryButton>
  )
}

/** The tool's own logo, or a plug when we have none. */
function ToolMark({ prompt }: { prompt: ConnectPrompt }): JSX.Element {
  const logo = toolLogo(prompt)
  if (!logo) {
    return (
      <span className={PROMPT_ICON}>
        <Plug size={16} strokeWidth={2} aria-hidden />
      </span>
    )
  }
  return (
    <span className={PROMPT_LOGO}>
      {/* Local files and an external logo host: a plain img, like the dashboard's other logos. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={logo}
        alt=""
        width={LOGO_PX}
        height={LOGO_PX}
        className="size-[18px] object-contain"
      />
    </span>
  )
}

/** A tool the work needs and the brand has not connected, with the button that connects it. */
export function ConnectPromptCard({ prompt, asked }: ConnectPromptCardProps): JSX.Element {
  const canConnect = useAgentAccess() !== 'viewer'
  return (
    <div className={PROMPT_CARD}>
      <ToolMark prompt={prompt} />
      <span className="min-w-0 flex-1 basis-48">
        <span className={PROMPT_TITLE}>{prompt.name} is not connected</span>
        {prompt.text && (
          <span className={PROMPT_TEXT}>
            <ToolText>{prompt.text}</ToolText>
          </span>
        )}
      </span>
      {prompt.via === 'app' ? (
        <AppConnect prompt={prompt} asked={asked} canConnect={canConnect} />
      ) : (
        <PlaceConnect prompt={prompt} />
      )}
    </div>
  )
}
