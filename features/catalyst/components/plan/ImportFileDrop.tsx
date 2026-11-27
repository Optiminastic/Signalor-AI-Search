'use client'

import { useRef, useState } from 'react'
import type { DragEvent, RefObject } from 'react'

import { ArrowUp } from '@/lib/icons'

interface ImportFileDropProps {
  /** "Excel" or "Word", for the wording. */
  kind: string
  accept: string
  fileName: string | null
  busy: boolean
  onFile: (file: File) => void
}

interface DropZone {
  over: boolean
  onDragOver: (e: DragEvent) => void
  onDragLeave: () => void
  onDrop: (e: DragEvent) => void
}

function useDropZone(onFile: (file: File) => void): DropZone {
  const [over, setOver] = useState(false)
  return {
    over,
    onDragOver: e => {
      e.preventDefault()
      setOver(true)
    },
    onDragLeave: () => setOver(false),
    onDrop: e => {
      e.preventDefault()
      setOver(false)
      const file = e.dataTransfer.files[0]
      if (file) onFile(file)
    },
  }
}

interface HiddenFileInputProps {
  inputRef: RefObject<HTMLInputElement | null>
  accept: string
  onFile: (file: File) => void
}

function HiddenFileInput({ inputRef, accept, onFile }: HiddenFileInputProps): JSX.Element {
  return (
    <input
      ref={inputRef}
      type="file"
      accept={accept}
      className="hidden"
      onChange={e => {
        const file = e.target.files?.[0]
        if (file) onFile(file)
        e.target.value = ''
      }}
    />
  )
}

/** Drop a file here, or click to choose one. */
export function ImportFileDrop({
  kind,
  accept,
  fileName,
  busy,
  onFile,
}: ImportFileDropProps): JSX.Element {
  const input = useRef<HTMLInputElement>(null)
  const { over, ...dropHandlers } = useDropZone(onFile)
  return (
    <button
      type="button"
      onClick={() => input.current?.click()}
      {...dropHandlers}
      disabled={busy}
      className={`flex flex-col items-center gap-2 rounded-xl border border-dashed px-4 py-9 text-center transition-colors ${
        over
          ? 'border-[#e04a3d] bg-[#fdf0ee] dark:bg-[#2a1715]'
          : 'border-[var(--cat-control-border)] hover:bg-[var(--cat-hover)]/50'
      }`}
    >
      <ArrowUp size={18} strokeWidth={2} className="text-[var(--cat-ink-3)]" aria-hidden />
      <span className="text-[13px] font-medium text-[var(--cat-ink)]">
        {busy
          ? `Reading ${fileName ?? 'file'}…`
          : `Drop your ${kind} file here, or click to choose`}
      </span>
      <span className="text-[11.5px] text-[var(--cat-ink-3)]">
        {accept.split(',').join(', ')} · up to 5 MB · first sheet, tables and lists are read
      </span>
      <HiddenFileInput inputRef={input} accept={accept} onFile={onFile} />
    </button>
  )
}
