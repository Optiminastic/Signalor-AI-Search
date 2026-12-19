'use client'

import { useState } from 'react'

import { studioErrorMessage, useConnectBlog, useDisconnectBlog } from '@/hooks/useContentStudio'
import type { KeyedPlatform } from '@/lib/api/content-studio'

import { BLOG_HELP, choicesFrom, type BlogChoice } from './blog-connect'
import { Field } from './Field'
import { PLATFORM_LABEL } from './publish-labels'
import { SelectField } from './SelectField'
import { INPUT } from './settings-patch'
import { WebhookSecret } from './WebhookSecret'

interface BlogConnectFormProps {
  slug: string
  platform: KeyedPlatform
  connected: boolean
  onDone: (connected: boolean) => void
}

const GHOST =
  'inline-flex h-[34px] cursor-pointer items-center rounded-md border border-[var(--cat-control-border)] px-3 ' +
  'text-[13px] font-medium text-[var(--cat-ink-2)] hover:bg-[var(--cat-hover)] disabled:opacity-50'
const MAIN =
  'inline-flex h-[34px] cursor-pointer items-center rounded-md bg-[#e04a3d] px-3 text-[13px] font-semibold ' +
  'text-white hover:bg-[#c93e32] disabled:opacity-50'

interface Values {
  key: string
  site: string
  choice: string
}

function Inputs({
  platform,
  value,
  onChange,
}: {
  platform: KeyedPlatform
  value: Values
  onChange: (v: Values) => void
}): JSX.Element {
  const help = BLOG_HELP[platform]
  return (
    <>
      {help.site ? (
        <Field label={help.site.label} hint={help.site.hint}>
          <input
            className={INPUT}
            value={value.site}
            placeholder={help.site.placeholder}
            onChange={e => onChange({ ...value, site: e.target.value })}
          />
        </Field>
      ) : null}
      {help.keyLabel ? (
        <Field label={help.keyLabel} hint={help.keyHint}>
          <input
            type="password"
            autoComplete="off"
            className={INPUT}
            value={value.key}
            onChange={e => onChange({ ...value, key: e.target.value })}
          />
        </Field>
      ) : null}
    </>
  )
}

function ChoicePicker({
  choices,
  value,
  onChange,
}: {
  choices: BlogChoice[]
  value: string
  onChange: (id: string) => void
}): JSX.Element {
  const options = Object.fromEntries(choices.map(c => [c.id, c.label]))
  return (
    <SelectField
      label="Which blog"
      value={value || choices[0].id}
      options={options}
      onChange={onChange}
    />
  )
}

interface ConnectForm {
  secret: string
  connect: ReturnType<typeof useConnectBlog>
  disconnect: ReturnType<typeof useDisconnectBlog>
  values: Values
  setValues: (v: Values) => void
  choices: BlogChoice[]
  submit: () => void
  remove: () => void
  error: string
}

function useConnectForm({ slug, platform, onDone }: BlogConnectFormProps): ConnectForm {
  const connect = useConnectBlog(slug)
  const disconnect = useDisconnectBlog(slug)
  const [values, setValues] = useState<Values>({ key: '', site: '', choice: '' })
  const [secret, setSecret] = useState('')
  const choices = choicesFrom(connect.error)
  const submit = (): void => {
    const choice = values.choice || choices[0]?.id || ''
    connect.mutate(
      { platform, key: values.key.trim(), site: values.site.trim(), choice },
      { onSuccess: saved => (saved.secret ? setSecret(saved.secret) : onDone(true)) },
    )
  }
  const remove = (): void => disconnect.mutate(platform, { onSuccess: () => onDone(false) })
  const failed = connect.isError && !choices.length ? studioErrorMessage(connect.error) : ''
  const error = failed || (disconnect.isError ? studioErrorMessage(disconnect.error) : '')
  return { secret, connect, disconnect, values, setValues, choices, submit, remove, error }
}

function mainLabel(f: ConnectForm): string {
  if (f.connect.isPending) return 'Checking…'
  return f.choices.length ? 'Use this blog' : 'Connect'
}

interface ButtonsProps {
  f: ConnectForm
  connected: boolean
  ready: boolean
  onCancel: () => void
}

function Buttons({ f, connected, ready, onCancel }: ButtonsProps): JSX.Element {
  const busy = f.connect.isPending || f.disconnect.isPending
  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      {connected ? (
        <button type="button" className={`${GHOST} mr-auto`} disabled={busy} onClick={f.remove}>
          Disconnect
        </button>
      ) : null}
      <button type="button" className={GHOST} disabled={busy} onClick={onCancel}>
        Cancel
      </button>
      <button type="button" className={MAIN} disabled={busy || !ready} onClick={f.submit}>
        {mainLabel(f)}
      </button>
    </div>
  )
}

/** Connect a Webflow, Wix, HubSpot or Ghost blog with the owner's own key, inside the publish window. */
export function BlogConnectForm(props: BlogConnectFormProps): JSX.Element {
  const f = useConnectForm(props)
  const label = PLATFORM_LABEL[props.platform]
  const help = BLOG_HELP[props.platform]
  const ready =
    (!help.keyLabel || Boolean(f.values.key.trim())) &&
    (!help.site || Boolean(f.values.site.trim()))
  if (f.secret) return <WebhookSecret secret={f.secret} onDone={() => props.onDone(true)} />
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-[var(--cat-border)] bg-[var(--cat-hover)]/40 p-3">
      <p className="text-[13px] font-semibold text-[var(--cat-ink)]">Connect {label}</p>
      <Inputs platform={props.platform} value={f.values} onChange={f.setValues} />
      {f.choices.length ? (
        <ChoicePicker
          choices={f.choices}
          value={f.values.choice}
          onChange={choice => f.setValues({ ...f.values, choice })}
        />
      ) : null}
      {f.error ? <p className="text-[12px] text-[#e04a3d]">{f.error}</p> : null}
      <Buttons
        f={f}
        connected={props.connected}
        ready={ready}
        onCancel={() => props.onDone(props.connected)}
      />
      <p className="text-[11.5px] text-[var(--cat-ink-3)]">
        {help.keyLabel
          ? `The key is checked with ${label} and stored encrypted.`
          : 'We make a signing secret for it and send a test request.'}{' '}
        Articles go as drafts unless you choose otherwise.
      </p>
    </div>
  )
}
