'use client'

import { ToolText } from '@/features/catalyst/components/agent-page/ToolText'
import { useMoreApps, type MoreAppsState } from '@/hooks/useMoreApps'
import type { MoreApp } from '@/lib/api/agent-mode-connectors'
import { Check } from '@/lib/icons'

interface MoreAppsGroupProps {
  orgSlug: string
  /** The heading over the list; "More apps" when it follows the other tools. */
  title?: string
}

/** Sign-in happens in another tab, so the list is re-read while this menu is open. */
const POLL_MS = 5000
const LOGO_PX = 28
const GROUP = 'mt-2 text-[11px] font-semibold tracking-wider text-[var(--cat-ink-3)] uppercase'
const NOTE = 'text-[12px] text-[var(--cat-ink-2)]'
const ROW =
  'flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-[var(--cat-hover)] disabled:cursor-wait'
const MUTED = 'text-[12px] text-[var(--cat-ink-3)]'
const NAME = 'min-w-0 flex-1 truncate text-[13.5px] font-medium text-[var(--cat-ink)]'

function Logo({ app }: { app: MoreApp }): JSX.Element {
  return (
    /* External logo host: a plain img, like the dashboard's other external images. */
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={app.logoUrl}
      alt=""
      width={LOGO_PX}
      height={LOGO_PX}
      loading="lazy"
      className="h-7 w-7 shrink-0 object-contain p-0.5"
    />
  )
}

interface AppRowProps {
  app: MoreApp
  apps: MoreAppsState
}

function ConnectedRow({ app, apps }: AppRowProps): JSX.Element {
  return (
    <div className="flex items-center gap-3 px-2.5 py-2">
      <Logo app={app} />
      <span className={NAME}>{app.name}</span>
      <span className="flex items-center gap-1 text-[12px] text-emerald-700">
        <Check size={13} strokeWidth={2.4} /> Connected
      </span>
      <button
        type="button"
        disabled={apps.busyApp === app.slug}
        onClick={() => apps.disconnect(app.slug)}
        className={`${MUTED} underline hover:text-[var(--cat-ink)]`}
      >
        Disconnect
      </button>
    </div>
  )
}

function ConnectRow({ app, apps }: AppRowProps): JSX.Element {
  const busy = apps.busyApp === app.slug
  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => apps.connect(app.slug)}
      aria-label={`Connect ${app.name}`}
      className={ROW}
    >
      <Logo app={app} />
      <span className={NAME}>{app.name}</span>
      <span className={MUTED}>{rowHint(app, busy)}</span>
    </button>
  )
}

function rowHint(app: MoreApp, busy: boolean): string {
  if (busy) return 'Opening…'
  // A connection that exists but is not live (expired, half finished) needs signing in again.
  return app.status ? 'Reconnect' : 'Connect'
}

/** What the section is, or why it is empty. A failed load says its own reason below instead. */
function Intro({ available, failed }: { available: boolean; failed: boolean }): JSX.Element | null {
  if (available) {
    return (
      <p className={NOTE}>
        Let the agent read from the apps you work in. It changes something there only after you
        approve it.
      </p>
    )
  }
  if (failed) return null
  return (
    <p className={NOTE}>
      <ToolText>Webflow, Notion, Google Docs and more are not switched on yet.</ToolText>
    </p>
  )
}

/**
 * More apps the Agent can read from (Webflow, Notion, Google Docs and others), in the
 * Connect tools menu. Each opens the provider's sign-in in a new tab; the Agent can
 * only read from them. Says so plainly when this server has not switched them on.
 */
export function MoreAppsGroup({
  orgSlug,
  title = 'More apps',
}: MoreAppsGroupProps): JSX.Element | null {
  const apps = useMoreApps(orgSlug, { newTab: true, pollMs: POLL_MS })
  if (apps.isLoading) return null
  return (
    <>
      <p className={GROUP}>{title}</p>
      <Intro available={apps.available} failed={Boolean(apps.error)} />
      {apps.error && (
        <p
          role="alert"
          className="my-1 rounded-md border border-[var(--cat-border)] bg-[var(--cat-hover)] px-2.5 py-2 text-[12px] leading-snug text-[var(--cat-ink)]"
        >
          {apps.error}
        </p>
      )}
      <ul className="-mx-2.5 flex flex-col gap-0.5">
        {apps.apps.map(app => (
          <li key={app.slug}>
            {app.connected ? (
              <ConnectedRow app={app} apps={apps} />
            ) : (
              <ConnectRow app={app} apps={apps} />
            )}
          </li>
        ))}
      </ul>
    </>
  )
}
