'use client'

import { useQueryClient } from '@tanstack/react-query'
import { KeyRound } from 'lucide-react'
import { useState } from 'react'

import {
  ConnectOption,
  ConnectSheet,
} from '@/features/catalyst/components/integrations/ConnectSheet'
import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { ApiError } from '@/lib/api/client'
import { connectShopifyCustomApp, getShopifyAuthUrl } from '@/lib/api/integrations'
import { useSession } from '@/lib/auth-client'
import { ExternalLink, Loader2 } from '@/lib/icons'

interface ShopifyConnectModalProps {
  /** The brand the store is connected to. */
  orgId?: number
  onClose: () => void
}

function errorMessage(err: unknown, fallback: string): string {
  if (err instanceof ApiError && err.data && typeof err.data === 'object') {
    const body = err.data as { error?: unknown }
    if (typeof body.error === 'string' && body.error) return body.error
  }
  return fallback
}

function Field({
  label,
  hint,
  value,
  placeholder,
  onChange,
}: {
  label: string
  hint: string
  value: string
  placeholder: string
  onChange: (v: string) => void
}): JSX.Element {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[12px] font-medium text-[var(--cat-ink)]">{label}</span>
      <input
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-9 rounded-md border border-[var(--cat-border)] bg-[var(--cat-card)] px-3 text-[13px] text-[var(--cat-ink)] placeholder:text-[var(--cat-ink-3)] focus:border-[#e04a3d] focus:outline-none"
      />
      <span className="text-[11px] text-[var(--cat-ink-3)]">{hint}</span>
    </label>
  )
}

interface ConnectState {
  shop: string
  setShop: (v: string) => void
  token: string
  setToken: (v: string) => void
  busy: boolean
  error: string
  showToken: boolean
  setShowToken: (v: boolean) => void
  install: () => void
  connectWithToken: () => void
}

interface Setters {
  setBusy: (v: boolean) => void
  setError: (v: string) => void
}

interface InstallTarget {
  email: string
  shop: string
  orgId?: number
}

/** Redirect to Shopify's OAuth consent screen; the backend callback returns. */
async function runInstall(target: InstallTarget, set: Setters): Promise<void> {
  const { email, shop } = target
  if (!email || !shop.trim()) return
  set.setBusy(true)
  set.setError('')
  try {
    window.location.href = await getShopifyAuthUrl(target)
  } catch (err) {
    set.setError(errorMessage(err, 'Could not start the Shopify install. Try again.'))
    set.setBusy(false)
  }
}

/** OAuth install (primary) + custom-app token (fallback), kept out of the JSX. */
function useShopifyConnect({ orgId, onClose }: ShopifyConnectModalProps): ConnectState {
  const { data: session } = useSession()
  const email = session?.user?.email ?? ''
  const queryClient = useQueryClient()
  const [shop, setShop] = useState('')
  const [token, setToken] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [showToken, setShowToken] = useState(false)

  const connectWithToken = async (): Promise<void> => {
    if (!email || !shop.trim() || !token.trim()) return
    setBusy(true)
    setError('')
    try {
      await connectShopifyCustomApp({ email, shopDomain: shop, accessToken: token, orgId })
      await queryClient.invalidateQueries({ queryKey: ['catalyst', 'integrations'] })
      onClose()
    } catch (err) {
      setError(errorMessage(err, 'Could not connect. Check the domain and token.'))
    } finally {
      setBusy(false)
    }
  }

  return {
    shop,
    setShop,
    token,
    setToken,
    busy,
    error,
    showToken,
    setShowToken,
    install: () => void runInstall({ email, shop, orgId }, { setBusy, setError }),
    connectWithToken: () => void connectWithToken(),
  }
}

function InstallButton({
  busy,
  disabled,
  onClick,
}: {
  busy: boolean
  disabled: boolean
  onClick: () => void
}): JSX.Element {
  return (
    <PrimaryButton wrapperClassName="self-start" disabled={disabled} onClick={onClick}>
      {busy ? (
        <>
          <Loader2 size={14} className="animate-spin" /> Redirecting to Shopify…
        </>
      ) : (
        <>
          <ExternalLink size={14} /> Install via Shopify
        </>
      )}
    </PrimaryButton>
  )
}

function TokenSection({ s }: { s: ConnectState }): JSX.Element {
  return (
    <>
      <Field
        label="Admin API access token"
        hint="Shopify Admin → Settings → Apps → Develop apps → your app → API credentials."
        value={s.token}
        placeholder="shpat_…"
        onChange={s.setToken}
      />
      <PrimaryButton
        wrapperClassName="self-start"
        disabled={s.busy || !s.shop.trim() || !s.token.trim()}
        onClick={s.connectWithToken}
      >
        {s.busy ? 'Connecting…' : 'Connect with token'}
      </PrimaryButton>
    </>
  )
}

/** The two ways to connect a store, as cards, then what the chosen one needs. */
function Ways({ s }: { s: ConnectState }): JSX.Element {
  return (
    <>
      <ConnectOption
        icon={ExternalLink}
        title="Install the Signalor app"
        description="Recommended. Approve the app on Shopify and you are sent back here, connected."
        selected={!s.showToken}
        onSelect={() => s.setShowToken(false)}
      />
      <ConnectOption
        icon={KeyRound}
        title="Use an access token"
        description="For stores that prefer not to install an app. Paste a custom-app Admin API token."
        selected={s.showToken}
        onSelect={() => s.setShowToken(true)}
      />
    </>
  )
}

/**
 * Connect Shopify, in the right-side panel. The store domain first, then one of
 * two ways: install the app (a redirect to Shopify's consent screen), or paste a
 * custom-app Admin API token.
 */
export function ShopifyConnectModal(props: ShopifyConnectModalProps): JSX.Element {
  const s = useShopifyConnect(props)
  return (
    <ConnectSheet
      title="Connect Shopify"
      subtitle="Choose how to connect your store. Signalor reads your catalog and applies a fix only when you approve it."
      logo="/logos/shopify.svg"
      onClose={props.onClose}
    >
      <Field
        label="Store domain"
        hint="Your permanent *.myshopify.com domain."
        value={s.shop}
        placeholder="my-store.myshopify.com"
        onChange={s.setShop}
      />
      <Ways s={s} />
      {s.showToken ? (
        <TokenSection s={s} />
      ) : (
        <InstallButton busy={s.busy} disabled={s.busy || !s.shop.trim()} onClick={s.install} />
      )}
      {s.error && (
        <p role="alert" className="text-[12px] text-[#E5484D]">
          {s.error}
        </p>
      )}
    </ConnectSheet>
  )
}
