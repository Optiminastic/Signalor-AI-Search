'use client'

import { type FormEvent, useState } from 'react'

import type { Brand } from '@/features/catalyst/brands-data'
import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { sameWebsite, settingsError, useUpdateBrand } from '@/hooks/useBrandSettings'
import { Check, Loader2 } from '@/lib/icons'

const INPUT =
  'h-9 w-full rounded-md border border-[var(--cat-border)] bg-[var(--cat-card)] px-3 text-[13px] text-[var(--cat-ink)] outline-none focus:border-[var(--cat-ink-3)]'
const LABEL = 'mb-1.5 block text-[12px] font-medium text-[var(--cat-ink-2)]'

interface BrandGeneralFormProps {
  brand: Brand
  /** Called with the new address when a save changed the website (not just its spelling). */
  onWebsiteChanged?: (url: string) => void
}

/** Brand name and website, saved to the brand; Save stays off until something changed. */
export function BrandGeneralForm({ brand, onWebsiteChanged }: BrandGeneralFormProps): JSX.Element {
  const [name, setName] = useState(brand.name)
  const [url, setUrl] = useState(brand.url)
  const update = useUpdateBrand(brand)
  const changed = name.trim() !== brand.name || url.trim() !== brand.url
  const valid = Boolean(name.trim() && url.trim())

  const onSubmit = (e: FormEvent): void => {
    e.preventDefault()
    if (!changed || !valid) return
    const movedSite = !sameWebsite(url, brand.url)
    update.mutate(
      { name, url },
      { onSuccess: () => (movedSite ? onWebsiteChanged?.(url.trim()) : undefined) },
    )
  }

  return (
    <form onSubmit={onSubmit}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="brand-name" label="Brand name" value={name} onChange={setName} />
        <Field id="brand-url" label="Website" value={url} onChange={setUrl} />
      </div>
      <div className="mt-4 flex items-center justify-end gap-3">
        <SaveStatus update={update} changed={changed} />
        <PrimaryButton type="submit" disabled={!changed || !valid || update.isPending}>
          {update.isPending && <Loader2 size={14} className="animate-spin" />}
          Save changes
        </PrimaryButton>
      </div>
    </form>
  )
}

interface FieldProps {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
}

function Field({ id, label, value, onChange }: FieldProps): JSX.Element {
  return (
    <div>
      <label htmlFor={id} className={LABEL}>
        {label}
      </label>
      <input id={id} className={INPUT} value={value} onChange={e => onChange(e.target.value)} />
    </div>
  )
}

interface SaveStatusProps {
  update: ReturnType<typeof useUpdateBrand>
  changed: boolean
}

function SaveStatus({ update, changed }: SaveStatusProps): JSX.Element | null {
  if (update.isError) {
    return (
      <span role="alert" className="text-[12px] text-[#c53f34]">
        {settingsError(update.error, 'Could not save. Try again.')}
      </span>
    )
  }
  if (update.isSuccess && !changed) {
    return (
      <span className="inline-flex items-center gap-1 text-[12px] text-[var(--cat-ink-3)]">
        <Check size={13} />
        Saved
      </span>
    )
  }
  return null
}
