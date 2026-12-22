'use client'

import {
  ConnectButton,
  ConnectedBadge,
  ConnectorCard,
  ConnectorFooterRow,
  ConnectorSpinner,
  DisconnectButton,
  type ConnectorTone,
} from '@/features/catalyst/components/integrations/ConnectorCard'
import { useActiveProject } from '@/hooks/useActiveProject'
import { useMoreApps, type MoreAppsState } from '@/hooks/useMoreApps'
import type { MoreApp } from '@/lib/api/agent-mode-connectors'

const LOGO_PX = 18

function describe(app: MoreApp): string {
  if (app.connected) return `The agent can read from ${app.name} when you ask about it in chat.`
  if (app.status)
    return `The connection needs renewing (${app.status.toLowerCase()}). Connect again.`
  return `Let the agent read from ${app.name}. It can't change anything there.`
}

function tone(app: MoreApp): ConnectorTone {
  if (app.connected) return 'connected'
  return app.status ? 'attention' : 'idle'
}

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
      className="object-contain"
    />
  )
}

interface AppCardProps {
  app: MoreApp
  apps: MoreAppsState
}

function AppAction({ app, apps, busy }: AppCardProps & { busy: boolean }): JSX.Element {
  if (busy) return <ConnectorSpinner />
  if (app.connected) return <ConnectedBadge />
  return <ConnectButton onClick={() => apps.connect(app.slug)} />
}

function AppCard({ app, apps }: AppCardProps): JSX.Element {
  const busy = apps.busyApp === app.slug
  return (
    <ConnectorCard
      name={app.name}
      description={describe(app)}
      mark={<Logo app={app} />}
      tone={tone(app)}
      action={<AppAction app={app} apps={apps} busy={busy} />}
      footer={
        app.connected ? (
          <ConnectorFooterRow>
            <DisconnectButton
              onClick={() => apps.disconnect(app.slug)}
              busy={busy}
              name={app.name}
            />
          </ConnectorFooterRow>
        ) : undefined
      }
    />
  )
}

/**
 * More apps the agent can read from, connected through Composio. Shown only when
 * it is set up for this deployment and the brand has the Growth Agent.
 */
export function MoreAppsSection(): JSX.Element | null {
  const orgSlug = useActiveProject().orgSlug ?? ''
  const apps = useMoreApps(orgSlug)
  if (!apps.available || apps.apps.length === 0) return null
  const connected = apps.apps.filter(a => a.connected).length
  return (
    <section className="mt-5">
      <h2 className="mb-1 flex items-baseline gap-2 text-[11px] font-semibold tracking-wider text-[var(--cat-ink-3)] uppercase">
        More apps
        <span className="text-[10.5px] font-medium tracking-normal text-[var(--cat-ink-3)]/70 normal-case">
          {connected} of {apps.apps.length} connected
        </span>
      </h2>
      <p className="mb-2.5 text-[12.5px] text-[var(--cat-ink-2)]">
        Connect an app and the agent can read from it in chat. Sign-in is handled by Composio;
        Signalor never stores your password or token.
      </p>
      {apps.error && (
        <p role="alert" className="text-primary-ink mb-2.5 text-[12.5px]">
          {apps.error}
        </p>
      )}
      <div className="grid items-stretch gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {apps.apps.map(app => (
          <AppCard key={app.slug} app={app} apps={apps} />
        ))}
      </div>
    </section>
  )
}
