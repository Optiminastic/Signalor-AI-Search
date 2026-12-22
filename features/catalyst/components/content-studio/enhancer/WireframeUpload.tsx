'use client'

import { useRef } from 'react'

import { useWireframePick } from '@/hooks/useWireframePick'
import { FileSpreadsheet, Loader2 } from '@/lib/icons'

const OUTLINE =
  'inline-flex h-[38px] shrink-0 items-center gap-1.5 rounded-lg border border-[var(--cat-control-border)] bg-[var(--cat-card)] px-3 text-[12.5px] font-medium text-[var(--cat-ink)] hover:bg-[var(--cat-hover)] disabled:opacity-50'

/** Pre-launch pages: upload an Excel wireframe and download it back with the copy rewritten. */
export function WireframeUpload(): JSX.Element {
  const input = useRef<HTMLInputElement>(null)
  const { pending, onPick } = useWireframePick()
  const Icon = pending ? Loader2 : FileSpreadsheet
  return (
    <>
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
        title="For pages not live yet: upload a wireframe with a Section and a Copy column"
      >
        <Icon size={14} className={pending ? 'animate-spin' : ''} />
        {pending ? 'Enhancing wireframe…' : 'Excel wireframe'}
      </button>
    </>
  )
}
