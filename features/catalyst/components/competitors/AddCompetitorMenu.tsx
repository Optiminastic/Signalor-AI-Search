'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'

import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { useActiveProject } from '@/hooks/useActiveProject'
import { useCompetitorEdits } from '@/hooks/useCompetitorEdits'
import { Plus } from '@/lib/icons'

const FIELD =
  'h-[34px] w-full rounded-md border border-[var(--cat-border)] bg-[var(--cat-card)] px-3 text-[13px] text-[var(--cat-ink)] placeholder:text-[var(--cat-ink-3)] focus:border-[#e04a3d] focus:outline-none'

interface FieldsProps {
  name: string
  url: string
  onName: (value: string) => void
  onUrl: (value: string) => void
}

function Fields({ name, url, onName, onUrl }: FieldsProps): JSX.Element {
  return (
    <>
      <input
        autoFocus
        required
        aria-label="Competitor name"
        placeholder="Name, e.g. Cosmos"
        value={name}
        onChange={e => onName(e.target.value)}
        className={FIELD}
      />
      <input
        required
        aria-label="Competitor website"
        placeholder="Website, e.g. cosmos.so"
        value={url}
        onChange={e => onUrl(e.target.value)}
        className={FIELD}
      />
    </>
  )
}

interface FormProps {
  onDone: () => void
}

function AddCompetitorForm({ onDone }: FormProps): JSX.Element {
  const { slug } = useActiveProject()
  const { add, isAdding, addError } = useCompetitorEdits(slug)
  const [name, setName] = useState('')
  const [url, setUrl] = useState('')

  async function submit(event: FormEvent): Promise<void> {
    event.preventDefault()
    try {
      await add({ name: name.trim(), url: url.trim() })
      onDone()
    } catch {
      // The hook keeps the message; it is shown under the fields.
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-2.5 p-3">
      <p className="text-[13px] font-semibold text-[var(--cat-ink)]">Add a competitor</p>
      <Fields name={name} url={url} onName={setName} onUrl={setUrl} />
      {addError && (
        <p role="alert" className="text-[12px] text-[#c53f34]">
          {addError}
        </p>
      )}
      <p className="text-[11.5px] leading-snug text-[var(--cat-ink-3)]">
        Tracked in every analysis from now on. Its visibility is measured in the AI answers.
      </p>
      <PrimaryButton type="submit" icon={Plus} disabled={isAdding || !slug}>
        {isAdding ? 'Adding…' : 'Add competitor'}
      </PrimaryButton>
    </form>
  )
}

/** The toolbar's add button and its small form. */
export function AddCompetitorMenu(): JSX.Element {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function onDown(event: MouseEvent): void {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false)
    }
    function onKey(event: KeyboardEvent): void {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={ref} className="relative">
      <PrimaryButton
        icon={Plus}
        iconOnly
        aria-label="Add competitor"
        aria-expanded={open}
        onClick={() => setOpen(v => !v)}
      />
      {open && (
        <div className="bg-background-primary-default absolute top-[calc(100%+4px)] right-0 z-30 w-[290px] rounded-2xl border border-[var(--cat-border-soft)] shadow-lg">
          <AddCompetitorForm onDone={() => setOpen(false)} />
        </div>
      )}
    </div>
  )
}
