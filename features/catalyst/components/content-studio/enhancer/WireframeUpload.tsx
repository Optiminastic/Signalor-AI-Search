'use client'

import { useRef } from 'react'

import { useWireframePick } from '@/hooks/useWireframePick'
import { FileSpreadsheet, Loader2 } from '@/lib/icons'

const OUTLINE =
  'inline-flex h-[34px] items-center gap-1.5 rounded-lg border border-[var(--cat-control-border)] px-3 text-[12px] font-medium text-[var(--cat-ink)] hover:bg-[var(--cat-hover)] disabled:opacity-50'

/** Pre-launch pages: upload an Excel wireframe and download it back with the copy rewritten. */
export function WireframeUpload(): JSX.Element {
  const input = useRef<HTMLInputElement>(null)
  const { pending, onPick } = useWireframePick()
  const Icon = pending ? Loader2 : FileSpreadsheet
  return (
    <div className="flex flex-wrap items-center gap-3 border-t border-[var(--cat-border)] pt-3">
      <input
        ref={input}
        type="file"
        accept=".xlsx"
        className="sr-only"
        aria-label="Excel wireframe"
        onChange={onPick}
      />
      <button
        type="button"
        className={OUTLINE}
        disabled={pending}
        onClick={() => input.current?.click()}
      >
        <Icon size={13} className={pending ? 'animate-spin' : ''} />
        {pending ? 'Enhancing wireframe…' : 'Enhance an Excel wireframe'}
      </button>
      <span className="text-[12px] text-[var(--cat-ink-3)]">
        For pages not live yet. Use a Section and a Copy column; only the copy changes, your layout
        and formatting stay as they are.
      </span>
    </div>
  )
}
