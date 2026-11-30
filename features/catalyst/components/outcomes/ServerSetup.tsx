import { CopyButton } from '@/features/catalyst/components/CopyButton'
import {
  maskSecret,
  orderSnippet,
  SERVER_TOKEN_ENV,
} from '@/features/catalyst/signals/server-snippet'
import type { TrackerSettings } from '@/lib/api/signals'

const STEP = 'text-[12.5px] font-medium text-[var(--cat-ink)]'

/**
 * Next.js sites: report visits and orders from the server, where nothing can block or
 * fake them. The secret is shown masked and only ever copied into an env variable.
 */
export function ServerSetup({ settings }: { settings: TrackerSettings }): JSX.Element | null {
  if (!settings.server_token) return null
  return (
    <details className="group rounded-lg border border-[var(--cat-card-border)] p-3">
      <summary className="cursor-pointer text-[13px] font-semibold text-[var(--cat-ink)]">
        Next.js: count every visit and verify orders from your server
      </summary>
      <div className="mt-3 flex flex-col gap-3">
        <div className="flex flex-col gap-1.5">
          <p className={STEP}>
            1. Set this secret in your hosting environment (never in your code)
          </p>
          <div className="flex items-center gap-2">
            <code className="min-w-0 flex-1 truncate rounded-md bg-[var(--cat-hover)]/60 px-2 py-1.5 font-mono text-[12px]">
              {SERVER_TOKEN_ENV}={maskSecret(settings.server_token)}
            </code>
            <CopyButton text={settings.server_token} label="Copy secret" />
          </div>
        </div>
        <p className={STEP}>
          2. Install with GitHub above (it adds the middleware that reports every page), or ask your
          developer to.
        </p>
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <p className={STEP}>3. Report orders from your order-success page</p>
            <CopyButton text={orderSnippet(settings.server_collect_url)} label="Copy code" />
          </div>
          <p className="text-[12px] text-[var(--cat-ink-3)]">
            Server-reported orders are verified. Your secret never appears in this code.
          </p>
        </div>
      </div>
    </details>
  )
}
