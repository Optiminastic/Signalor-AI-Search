'use client'

import { useState } from 'react'

import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import type { BrandProfile, BrandProfileSections } from '@/lib/api/brand-profile'

const FIELD =
  'w-full rounded-md border border-[var(--cat-border)] bg-transparent px-3 text-[13px] text-[var(--cat-ink)] outline-none focus:border-[var(--cat-ink-3)]'

interface FieldProps {
  label: string
  value: string
  onChange: (v: string) => void
  max: number
  placeholder: string
}

function Field({ label, value, onChange, max, placeholder }: FieldProps): JSX.Element {
  return (
    <label className="flex flex-col gap-1 text-[11px] font-semibold text-[var(--cat-ink-3)]">
      {label}
      <input
        value={value}
        onChange={e => onChange(e.target.value)}
        maxLength={max}
        placeholder={placeholder}
        className={`${FIELD} h-9`}
      />
    </label>
  )
}

interface AuthorCardProps {
  profile: BrandProfile
  saving: boolean
  onSave: (patch: BrandProfileSections) => void
}

/** The byline on every page the agent writes for this brand. Set by a person, never generated. */
export function AuthorCard({ profile, saving, onSave }: AuthorCardProps): JSX.Element {
  const [name, setName] = useState(profile.author.name ?? '')
  const [bio, setBio] = useState(profile.author.bio ?? '')
  const changed = name !== (profile.author.name ?? '') || bio !== (profile.author.bio ?? '')
  return (
    <section className="cat-card-edge flex flex-col gap-3 rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-4">
      <div>
        <h2 className="text-[14px] font-semibold text-[var(--cat-ink)]">Author</h2>
        <p className="text-[12px] text-[var(--cat-ink-3)]">
          Shown as the byline on pages the agent writes. Use a real person; AI engines trust named
          authors more.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-[1fr_2fr]">
        <Field
          label="Name"
          value={name}
          onChange={setName}
          max={120}
          placeholder="e.g. Riya Shah"
        />
        <Field
          label="Short bio"
          value={bio}
          onChange={setBio}
          max={400}
          placeholder="e.g. Head of Print, 12 years in screen printing"
        />
      </div>
      <div className="flex justify-end">
        <PrimaryButton
          onClick={() => onSave({ author: { name: name.trim(), bio: bio.trim() } })}
          disabled={!changed || saving}
        >
          Save author
        </PrimaryButton>
      </div>
    </section>
  )
}
