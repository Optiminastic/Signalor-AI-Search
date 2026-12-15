'use client'

import { useEffect, useState } from 'react'

import { reviewBrandProfile, updateBrandProfile } from '@/lib/api/brand-profile'
import { useSession } from '@/lib/auth-client'
import { ArrowLeft, ArrowRight, Loader2 } from '@/lib/icons'
import { siteKey, useOnboardingWizardStore } from '@/stores/useOnboardingWizardStore'

import { EMPTY_PROFILE, profileSources, toSections, type ProfileValues } from './profile-fields'
import { ProfileForm } from './profile-form'
import { useProfileDraft } from './use-profile-draft'

const BACK_CLASS =
  'shadow-input text-foreground flex h-10 flex-1 items-center justify-center gap-1.5 rounded-md border border-neutral-200 bg-white text-[13px] font-medium transition hover:bg-neutral-50'
const NEXT_CLASS =
  'auth-cta-btn flex h-10 flex-[2] items-center justify-center gap-1.5 rounded-md text-[15px] font-medium text-white disabled:cursor-not-allowed disabled:opacity-50'

function Reading({ site }: { site: string }): JSX.Element {
  return (
    <div className="flex flex-col items-center gap-3 py-12 text-center">
      <Loader2 className="h-5 w-5 animate-spin text-neutral-400" />
      <p className="text-xs text-neutral-500">
        Reading {site} and its Google results. This takes up to a minute.
      </p>
    </div>
  )
}

function Sources({ urls }: { urls: string[] }): JSX.Element | null {
  if (urls.length === 0) {
    return (
      <p className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
        We couldn&apos;t read your site, so the profile is empty. Fill it in: prompts and every
        analysis use it.
      </p>
    )
  }
  return (
    <p className="text-[11px] leading-relaxed text-neutral-400">
      Written only from {urls.length} sources:{' '}
      {urls.map(u => siteKey(u) + new URL(u).pathname.replace(/\/$/, '')).join(', ')}. Anything we
      couldn&apos;t find is left empty.
    </p>
  )
}

/** Step 4: the brand profile, drafted from the site and Google, checked by the owner. */
export function ProfileStep(): JSX.Element {
  const { orgId, siteUrl, setStep, setPrompts } = useOnboardingWizardStore()
  const { data: session } = useSession()
  const draft = useProfileDraft(orgId)
  const [values, setValues] = useState<ProfileValues>(EMPTY_PROFILE)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (draft.status === 'ready') setValues(draft.values)
  }, [draft])

  const save = async (): Promise<void> => {
    if (draft.status !== 'ready') return
    const email = session?.user?.email ?? ''
    setSaving(true)
    setError('')
    try {
      await updateBrandProfile(draft.slug, email, toSections(values, draft.profile))
      await reviewBrandProfile(draft.slug, email, 'approve')
      setPrompts([]) // prompts are written again from the approved profile
      setStep('install')
    } catch {
      setError("Couldn't save the profile. Try again.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-4">
      {draft.status === 'reading' && <Reading site={siteKey(siteUrl)} />}
      {draft.status === 'failed' && (
        <p className="rounded-md border border-neutral-200 bg-white px-3 py-4 text-center text-xs text-neutral-500">
          We couldn&apos;t build the profile right now. Skip this step; it&apos;s filled in after
          your first analysis and you can edit it under Brand profile.
        </p>
      )}
      {draft.status === 'ready' && (
        <>
          <Sources urls={profileSources(draft.profile)} />
          <ProfileForm values={values} onChange={setValues} disabled={saving} />
        </>
      )}
      {error && <p className="text-destructive text-xs font-medium">{error}</p>}
      <div className="flex gap-2">
        <button type="button" onClick={() => setStep('url')} className={BACK_CLASS}>
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
        {draft.status === 'ready' ? (
          <button type="button" onClick={save} disabled={saving} className={NEXT_CLASS}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Looks right'}
            {!saving && <ArrowRight className="h-4 w-4" />}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setStep('install')}
            disabled={draft.status === 'reading'}
            className={NEXT_CLASS}
          >
            Skip for now
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  )
}
