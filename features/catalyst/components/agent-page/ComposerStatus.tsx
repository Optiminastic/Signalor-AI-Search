'use client'

import { connectedText, logoFor } from '@/features/catalyst/components/agent-page/composer-status'
import { useAgentStatus } from '@/hooks/useAgentStatus'

/** How many logos overlap at the start of the line before the text says the rest. */
const MAX_LOGOS = 4
const LOGO_ICON_PX = 13

interface ComposerStatusProps {
  orgSlug: string
}

/** "GSC and Bing Webmaster connected · Agent · 24 tools", above the message box. */
export function ComposerStatus({ orgSlug }: ComposerStatusProps): JSX.Element | null {
  const status = useAgentStatus(orgSlug)
  if (!status) return null
  const withLogos = status.connected.filter(c => logoFor(c.key)).slice(0, MAX_LOGOS)
  return (
    <div className="flex items-center gap-2 px-3 pt-1.5 pb-2 text-[12px] text-[var(--cat-ink-2)]">
      {withLogos.length > 0 && (
        <span className="flex -space-x-1.5" aria-hidden>
          {withLogos.map(c => (
            <span
              key={c.key}
              // Always white: app logos are drawn for a light background (Notion's is black).
              className="grid size-6 place-items-center rounded-full border border-[var(--cat-border)] bg-white"
            >
              {/* Some logos come from an external host: a plain img, like the apps list. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={logoFor(c.key) ?? ''}
                alt=""
                width={LOGO_ICON_PX}
                height={LOGO_ICON_PX}
                loading="lazy"
                className="size-[13px] object-contain"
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
