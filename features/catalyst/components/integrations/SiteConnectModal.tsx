'use client'

import { useQueryClient } from '@tanstack/react-query'
import { useId, useState, type FormEvent } from 'react'

import { ConnectSheet } from '@/features/catalyst/components/integrations/ConnectSheet'
import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { ApiError } from '@/lib/api/client'
import { connectWooCommerce, connectWordPress, type SiteCredentials } from '@/lib/api/integrations'
import { useSession } from '@/lib/auth-client'

/** The integrations that connect with the site's own keys. */
export type SiteProvider = 'wordpress' | 'woocommerce'

interface ProviderCopy {
  title: string
  /** Left out when we ship no logo for it. */
  logo?: string
  intro: string
  urlLabel: string
  keyLabel: string
  secretLabel: string
  /** Where in the site's admin the keys are made. */
  where: string
  connect: (input: SiteCredentials) => Promise<void>
}

const COPY: Record<SiteProvider, ProviderCopy> = {
  wordpress: {
    title: 'Connect WordPress',
    logo: '/logos/wordpress.svg',
    intro: 'Signalor reads your posts and pages, and applies a fix only when you approve it.',
    urlLabel: 'Site address',
    keyLabel: 'WordPress username',
    secretLabel: 'Application password',
    where: 'In WordPress: Users, your profile, Application Passwords. Add one named Signalor.',
    connect: connectWordPress,
  },
  woocommerce: {
    title: 'Connect WooCommerce',
    intro: 'Signalor reads your products and orders. A read-only key is enough.',
    urlLabel: 'Store address',
    keyLabel: 'Consumer key',
    secretLabel: 'Consumer secret',
    where:
      'In WordPress: WooCommerce, Settings, Advanced, REST API. Add a key with Read permission.',
    connect: connectWooCommerce,
  },
}

const INPUT =
  'h-9 w-full rounded-md border border-[var(--cat-border)] bg-transparent px-2.5 text-[13px] text-[var(--cat-ink)] outline-none placeholder:text-[var(--cat-ink-3)] focus:ring-2 focus:ring-[#e04a3d]/40'

/** The server's own reason (wrong password, site unreachable), or a plain fallback. */
function reason(err: unknown): string {
  if (err instanceof ApiError && err.data && typeof err.data === 'object') {
    const body = err.data as { error?: unknown; detail?: unknown }
    const message = body.error ?? body.detail
    if (typeof message === 'string' && message) return message
  }
  return 'Could not connect. Check the address and the keys, then try again.'
}

interface FieldProps {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  /** Hidden as it is typed, and never offered back by the browser. */
  secret?: boolean
}

function Field({ label, value, onChange, placeholder, secret = false }: FieldProps): JSX.Element {
  const id = useId()
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-[12px] font-medium text-[var(--cat-ink-2)]">
        {label}
      </label>
      <input
        id={id}
        type={secret ? 'password' : 'text'}
        autoComplete={secret ? 'off' : undefined}
        value={value}
        onChange={event => onChange(event.target.value)}
        placeholder={placeholder}
        required
        className={INPUT}
      />
    </div>
  )
}

interface SiteConnectModalProps {
  provider: SiteProvider
  /** The brand the site is connected to. */
  orgId?: number
  onClose: () => void
}

interface ConnectForm {
  siteUrl: string
  keyId: string
  secret: string
  busy: boolean
  error: string
  set: (field: 'siteUrl' | 'keyId' | 'secret', value: string) => void
  submit: (event: FormEvent) => void
}

/** The form's state and its one action: check the keys with the server and connect. */
function useConnectForm({ provider, orgId, onClose }: SiteConnectModalProps): ConnectForm {
  const email = useSession().data?.user?.email ?? ''
  const queryClient = useQueryClient()
  const [values, setValues] = useState({ siteUrl: '', keyId: '', secret: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const run = async (): Promise<void> => {
    if (!email) return setError('Sign in again to connect this.')
    setBusy(true)
    setError('')
    try {
      await COPY[provider].connect({ email, orgId, ...values })
      await queryClient.invalidateQueries({ queryKey: ['catalyst', 'integrations'] })
      onClose()
    } catch (err) {
      setError(reason(err))
    } finally {
      setBusy(false)
    }
  }

  return {
    ...values,
    busy,
    error,
    set: (field, value) => setValues(current => ({ ...current, [field]: value })),
    submit: event => {
      event.preventDefault()
      void run()
    },
  }
}

/**
 * Connect a site that signs in with its own keys (WordPress, WooCommerce): the
 * address, the key and its secret, with where to find them. The server checks the
 * keys against the site before anything is saved.
 */
export function SiteConnectModal(props: SiteConnectModalProps): JSX.Element {
  const copy = COPY[props.provider]
  const form = useConnectForm(props)
  return (
    <ConnectSheet title={copy.title} subtitle={copy.intro} logo={copy.logo} onClose={props.onClose}>
      <form onSubmit={form.submit} className="flex flex-col gap-3">
        <SiteFields copy={copy} form={form} />
        {form.error && (
          <p role="alert" className="text-[12px] text-[#E5484D]">
            {form.error}
          </p>
        )}
        <PrimaryButton type="submit" disabled={form.busy} wrapperClassName="self-start">
          {form.busy ? 'Checking…' : 'Connect'}
        </PrimaryButton>
      </form>
    </ConnectSheet>
  )
}

function SiteFields({ copy, form }: { copy: ProviderCopy; form: ConnectForm }): JSX.Element {
  return (
    <>
      <Field
        label={copy.urlLabel}
        value={form.siteUrl}
        onChange={value => form.set('siteUrl', value)}
        placeholder="https://yoursite.com"
      />
      <Field
        label={copy.keyLabel}
        value={form.keyId}
        onChange={value => form.set('keyId', value)}
      />
      <Field
        label={copy.secretLabel}
        value={form.secret}
        onChange={value => form.set('secret', value)}
        secret
      />
      <p className="text-[11.5px] leading-snug text-[var(--cat-ink-3)]">{copy.where}</p>
    </>
  )
}
