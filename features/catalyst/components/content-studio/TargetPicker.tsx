'use client'

import Link from 'next/link'
import { useState } from 'react'

import { useActiveRunSlug } from '@/features/catalyst/components/backlinks/hooks/useActiveRunSlug'
import { useBrandPath } from '@/hooks/useBrandPath'
import type { KeyedPlatform, Platform, PublishTarget } from '@/lib/api/content-studio'

import { isKeyed } from './blog-connect'
import { BlogConnectForm } from './BlogConnectForm'

interface TargetPickerProps {
  targets: PublishTarget[]
  value: Platform | null
  onChange: (platform: Platform) => void
}

const ACTION = 'shrink-0 cursor-pointer text-[12.5px] font-medium text-[#e04a3d] hover:underline'

interface RowProps {
  target: PublishTarget
  selected: boolean
  onSelect: () => void
  onConnect: () => void
}

function RowAction({
  target,
  onConnect,
}: {
  target: PublishTarget
  onConnect: () => void
}): JSX.Element | null {
  const brandPath = useBrandPath()
  if (isKeyed(target.platform)) {
    return (
      <button type="button" className={ACTION} onClick={onConnect}>
        {target.connected ? 'Change' : 'Connect'}
      </button>
    )
  }
  if (target.connected) return null
  return (
    <Link href={brandPath('integrations')} className={ACTION}>
      Connect
    </Link>
  )
}

function TargetRow({ target, selected, onSelect, onConnect }: RowProps): JSX.Element {
  const frame = selected
    ? 'border-[#e04a3d] bg-[#e04a3d]/5'
    : 'border-[var(--cat-control-border)] hover:bg-[var(--cat-hover)]'
  return (
    <div
      className={`flex items-center gap-3 rounded-lg border px-3 py-2.5 transition-colors ${frame}`}
    >
      <button
        type="button"
        role="radio"
        aria-checked={selected}
        disabled={!target.connected}
        onClick={onSelect}
        className="min-w-0 flex-1 cursor-pointer text-left disabled:cursor-default"
      >
        <span className="block text-[13px] font-semibold text-[var(--cat-ink)]">
          {target.label}
        </span>
        <span className="block truncate text-[12px] text-[var(--cat-ink-3)]">
          {target.connected ? target.name || 'Connected' : 'Not connected'}
        </span>
      </button>
      <RowAction target={target} onConnect={onConnect} />
    </div>
  )
}

/** The platforms to choose from. Webflow, Wix, HubSpot and Ghost connect right here with a key;
 *  the others link to Integrations. */
export function TargetPicker({ targets, value, onChange }: TargetPickerProps): JSX.Element {
  const slug = useActiveRunSlug().slug
  const [connecting, setConnecting] = useState<KeyedPlatform | null>(null)
  const open = targets.find(t => t.platform === connecting)
  const done = (connected: boolean): void => {
    if (connected && connecting) onChange(connecting)
    setConnecting(null)
  }
  return (
    <div className="flex flex-col gap-2">
      <div role="radiogroup" aria-label="Where to publish" className="flex flex-col gap-2">
        {targets.map(t => (
          <TargetRow
            key={t.platform}
            target={t}
            selected={value === t.platform}
            onSelect={() => onChange(t.platform)}
            onConnect={() => isKeyed(t.platform) && setConnecting(t.platform)}
          />
        ))}
      </div>
      {open && slug && connecting ? (
        <BlogConnectForm
          slug={slug}
          platform={connecting}
          connected={open.connected}
          onDone={done}
        />
      ) : null}
    </div>
  )
}
