'use client'

import { useState } from 'react'

import {
  profileSources,
  toSections,
  toValues,
  type ProfileValues,
} from '@/components/onboarding/profile-fields'
import { ProfileForm } from '@/components/onboarding/profile-form'
import { AuthorCard } from '@/features/catalyst/components/brand-profile/AuthorCard'
import { DataState } from '@/features/catalyst/components/DataState'
import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { useActiveProject } from '@/hooks/useActiveProject'
import { useBrandProfile, useBrandProfileMutations } from '@/hooks/useBrandProfile'
import {
  maxProducts,
  type BrandProfile,
  type BrandProfileSections,
  type ReviewDecision,
} from '@/lib/api/brand-profile'

import { ProfileReviewBar } from './ProfileReviewBar'
import { ProfileSources } from './ProfileSources'

interface Mutations {
  save: (patch: BrandProfileSections) => void
  review: (decision: ReviewDecision) => void
  saving: boolean
  reviewing: boolean
}

/** Settings → Brands → Profile: what AI is told about this brand, as plain fields. */
export function BrandProfileView(): JSX.Element {
  const { orgSlug, email, isLoading: projectLoading } = useActiveProject()
  const { data, isLoading, isError } = useBrandProfile(orgSlug, email)
  const mutations = useBrandProfileMutations(orgSlug, email)
  return (
    <DataState
      isLoading={projectLoading || isLoading}
      isError={isError}
      isEmpty={!orgSlug || !data}
      emptyTitle="No brand profile yet"
      emptyHint="Run an analysis for this brand. A draft profile is made automatically, then you review it here."
    >
      {data && (
        <ProfileBody
          key={`${data.status}:${data.last_verified_at ?? ''}`}
          profile={data}
          mutations={mutations}
        />
      )}
    </DataState>
  )
}

function SaveRow({
  dirty,
  saving,
  onDiscard,
  onSave,
}: {
  dirty: boolean
  saving: boolean
  onDiscard: () => void
  onSave: () => void
}): JSX.Element {
  return (
    <div className="mt-4 flex items-center justify-end gap-2 border-t border-[var(--cat-border)] pt-4">
      <button
        type="button"
        onClick={onDiscard}
        disabled={!dirty || saving}
        className="h-[34px] rounded-md px-3 text-[13px] font-medium text-[var(--cat-ink-2)] transition-colors hover:bg-[var(--cat-hover)] disabled:opacity-40"
      >
        Discard
      </button>
      <PrimaryButton onClick={onSave} disabled={!dirty || saving}>
        {saving ? 'Saving…' : 'Save profile'}
      </PrimaryButton>
    </div>
  )
}

interface ProfileBodyProps {
  profile: BrandProfile
  mutations: Mutations
}

function ProfileBody({ profile, mutations }: ProfileBodyProps): JSX.Element {
  const [values, setValues] = useState<ProfileValues>(() => toValues(profile))
  const saved = toValues(profile)
  const dirty = JSON.stringify(values) !== JSON.stringify(saved)
  return (
    <div className="space-y-5">
      <ProfileReviewBar profile={profile} busy={mutations.reviewing} onReview={mutations.review} />
      <section className="rounded-xl border border-[var(--cat-border)] bg-[var(--cat-card)] p-5">
        <h3 className="text-[14px] font-semibold text-[var(--cat-ink)]">About the brand</h3>
        <p className="mt-0.5 mb-4 text-[12px] text-[var(--cat-ink-3)]">
          What AI engines and our writers are told about this brand.
        </p>
        <ProfileForm
          values={values}
          onChange={setValues}
          disabled={mutations.saving}
          maxProducts={maxProducts(profile)}
        />
        <SaveRow
          dirty={dirty}
          saving={mutations.saving}
          onDiscard={() => setValues(saved)}
          onSave={() => mutations.save(toSections(values, profile))}
        />
      </section>
      <AuthorCard
        key={`${profile.author.name ?? ''}|${profile.author.bio ?? ''}`}
        profile={profile}
        saving={mutations.saving}
        onSave={mutations.save}
      />
      <ProfileSources urls={profileSources(profile).urls} />
    </div>
  )
}
