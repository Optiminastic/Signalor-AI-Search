import type { ReactNode } from 'react'

import { CopyButton } from '@/features/catalyst/components/CopyButton'
import { TrackerInstall } from '@/features/catalyst/components/outcomes/TrackerInstall'
import {
  maskSecret,
  orderSnippet,
  SERVER_TOKEN_ENV,
} from '@/features/catalyst/signals/server-snippet'
import type { TrackerSetup } from '@/hooks/useTrackerSetup'
import type { TrackerSettings } from '@/lib/api/signals'

const NOTE = 'text-[12px] text-[var(--cat-ink-3)]'

function Step({
  n,
  title,
  children,
}: {
  n: number
  title: string
  children: ReactNode
}): JSX.Element {
  return (
    <li className="flex gap-3">
      <span className="grid size-5 shrink-0 place-items-center rounded-full bg-[var(--cat-hover)] text-[11px] font-semibold text-[var(--cat-ink-2)] tabular-nums">
        {n}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <p className="text-[12.5px] font-medium text-[var(--cat-ink)]">{title}</p>
        {children}
      </div>
    </li>
  )
}

function SecretLine({ token }: { token: string }): JSX.Element {
  return (
    <div className="flex items-center gap-2">
      <code className="min-w-0 flex-1 truncate rounded-md bg-[var(--cat-hover)]/60 px-2 py-1.5 font-mono text-[12px]">
        {SERVER_TOKEN_ENV}={maskSecret(token)}
      </code>
      <CopyButton text={token} label="Copy secret" />
    </div>
  )
}

interface NextjsSetupProps {
  settings: TrackerSettings
  setup: TrackerSetup
}

/**
 * Next.js: visits and AI-crawler hits from the server (the middleware), orders verified
 * from the order-success page. The script is optional on top.
 */
export function NextjsSetup({ settings, setup }: NextjsSetupProps): JSX.Element {
  return (
    <div className="flex flex-col gap-3">
      <ol className="flex flex-col gap-3">
        <Step n={1} title="Set this secret in your hosting environment (never in your code)">
          <SecretLine token={settings.server_token} />
        </Step>
        <Step n={2} title="Add the middleware that counts every visit and AI crawler">
          <TrackerInstall setup={setup} />
        </Step>
        <Step n={3} title="Report orders from your order-success page">
          <div className="flex flex-wrap items-center gap-3">
            <CopyButton text={orderSnippet(settings.server_collect_url)} label="Copy code" />
            <span className={NOTE}>
              Server-reported orders are verified. Your secret never appears in it.
            </span>
          </div>
        </Step>
      </ol>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--cat-card-border)] pt-3">
        <p className={NOTE}>
          Optional: also add the script for time on page, scroll depth and add-to-cart.
        </p>
        <CopyButton text={settings.script_tag} label="Copy script" />
      </div>
    </div>
  )
}
