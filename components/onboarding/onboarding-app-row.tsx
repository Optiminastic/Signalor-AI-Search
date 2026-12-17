'use client'

import type { MoreApp } from '@/lib/api/agent-mode-connectors'
import { CheckCircle2, ExternalLink, Loader2 } from '@/lib/icons'

const LOGO_PX = 28

interface OnboardingAppRowProps {
  app: MoreApp
  busy: boolean
  onConnect: () => void
}

function RowAction({ app, busy, onConnect }: OnboardingAppRowProps): JSX.Element {
  if (busy) return <Loader2 className="h-4 w-4 animate-spin text-neutral-400" />
  if (app.connected) {
    return (
      <span className="flex items-center gap-1.5 text-xs font-medium text-[#047857]">
        <CheckCircle2 className="h-4 w-4" />
        Connected
      </span>
    )
  }
  return (
    <button
      type="button"
      onClick={onConnect}
      className="shadow-input text-foreground flex h-8 items-center gap-1.5 rounded-md border border-neutral-200 bg-white px-3 text-xs font-medium transition hover:bg-neutral-50"
    >
      <ExternalLink className="h-3.5 w-3.5" />
      {app.status ? 'Reconnect' : 'Connect'}
    </button>
  )
}

/** One connectable app in the onboarding step: logo, name, and its state. */
export function OnboardingAppRow(props: OnboardingAppRowProps): JSX.Element {
  const { app } = props
  return (
    <div className="flex items-center gap-3 py-2.5">
      {/* External logo host: a plain img, like the dashboard's other external images. */}
      <img
        src={app.logoUrl}
        alt=""
        width={LOGO_PX}
        height={LOGO_PX}
        loading="lazy"
        className="shrink-0 object-contain"
      />
      <div className="min-w-0 flex-1">
        <p className="text-foreground truncate text-[13px] font-medium">{app.name}</p>
        {app.status && !app.connected && (
          <p className="text-xs font-light text-neutral-400">
            Connection needs renewing ({app.status.toLowerCase()}).
          </p>
        )}
      </div>
      <RowAction {...props} />
    </div>
  )
}
