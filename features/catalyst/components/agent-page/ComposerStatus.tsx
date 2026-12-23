'use client'

import Image from 'next/image'

import { connectedText, logoFor } from '@/features/catalyst/components/agent-page/composer-status'
import { useAgentStatus } from '@/hooks/useAgentStatus'

/** How many logos overlap at the start of the line before the text says the rest. */
const MAX_LOGOS = 4
const LOGO_ICON_PX = 12

interface ComposerStatusProps {
  orgSlug: string
}

/** "GSC and Bing Webmaster connected · Agent · 24 tools", above the message box. */
export function ComposerStatus({ orgSlug }: ComposerStatusProps): JSX.Element | null {
  const status = useAgentStatus(orgSlug)
  if (!status) return null
  const withLogos = status.connected.filter(c => logoFor(c.key)).slice(0, MAX_LOGOS)
  return (
    <div className="flex items-center gap-1.5 border-b border-[var(--cat-border)] px-3.5 py-2 text-[11.5px] text-[var(--cat-ink-3)]">
      {withLogos.length > 0 && (
        <span className="flex -space-x-1.5" aria-hidden>
          {withLogos.map(c => (
            <span
              key={c.key}
              className="grid size-[22px] place-items-center rounded-full border border-[var(--cat-border)] bg-[var(--cat-card)]"
            >
              <Image
                src={logoFor(c.key) ?? ''}
                alt=""
                width={LOGO_ICON_PX}
                height={LOGO_ICON_PX}
                className="size-3 object-contain"
              />
            </span>
          ))}
        </span>
      )}
      <span className="min-w-0 truncate">{connectedText(status.connected.map(c => c.label))}</span>
      <span aria-hidden className="size-1 shrink-0 rounded-full bg-[var(--cat-ink-3)]" />
      <span className="shrink-0 tabular-nums">Agent · {status.tools} tools</span>
    </div>
  )
}
