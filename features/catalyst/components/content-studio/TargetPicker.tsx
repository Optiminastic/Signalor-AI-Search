'use client'

import Link from 'next/link'

import { useBrandPath } from '@/hooks/useBrandPath'
import type { Platform, PublishTarget } from '@/lib/api/content-studio'

interface TargetPickerProps {
  targets: PublishTarget[]
  value: Platform | null
  onChange: (platform: Platform) => void
}

/** The connected platforms to choose from; unconnected ones link to Integrations. */
export function TargetPicker({ targets, value, onChange }: TargetPickerProps): JSX.Element {
  const brandPath = useBrandPath()
  return (
    <div role="radiogroup" aria-label="Where to publish" className="flex flex-col gap-2">
      {targets.map(t => (
        <button
          key={t.platform}
          type="button"
          role="radio"
          aria-checked={value === t.platform}
          disabled={!t.connected}
          onClick={() => onChange(t.platform)}
          className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors disabled:cursor-default ${
            value === t.platform
              ? 'border-[#e04a3d] bg-[#e04a3d]/5'
              : 'border-[var(--cat-control-border)] hover:bg-[var(--cat-hover)] disabled:hover:bg-transparent'
          }`}
        >
          <span className="min-w-0">
            <span className="block text-[13px] font-semibold text-[var(--cat-ink)]">{t.label}</span>
            <span className="block truncate text-[12px] text-[var(--cat-ink-3)]">
              {t.connected ? t.name || 'Connected' : 'Not connected'}
            </span>
          </span>
          {t.connected ? null : (
            <Link
              href={brandPath('integrations')}
              onClick={e => e.stopPropagation()}
              className="shrink-0 text-[12.5px] font-medium text-[#e04a3d] hover:underline"
            >
              Connect
            </Link>
          )}
        </button>
      ))}
    </div>
  )
}
