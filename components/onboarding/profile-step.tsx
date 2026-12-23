'use client'

import { useEffect, useState, type ReactNode } from 'react'

import { reviewBrandProfile, updateBrandProfile } from '@/lib/api/brand-profile'
import { useSession } from '@/lib/auth-client'
import { ArrowLeft, ArrowRight, Loader2 } from '@/lib/icons'
import { siteKey, useOnboardingWizardStore } from '@/stores/useOnboardingWizardStore'

import { BrandHeader } from './brand-header'
import {
  EMPTY_PROFILE,
  filledFieldCount,
  PROFILE_FIELD_COUNT,
  profileSources,
  toSections,
  type ProfileValues,
} from './profile-fields'
import { ProfileForm } from './profile-form'
import { useMarketCompetitors } from './use-market-competitors'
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

interface StepActionsProps {
  ready: boolean
  reading: boolean
  saving: boolean
  onBack: () => void
  onSave: () => void
  onSkip: () => void
}

function StepActions({
  ready,
  reading,
  saving,
  onBack,
  onSave,
  onSkip,
}: StepActionsProps): JSX.Element {
  return (
    <div className="flex gap-2 lg:w-[360px]">
      <button type="button" onClick={onBack} className={BACK_CLASS}>
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>
      {ready ? (
        <button type="button" onClick={onSave} disabled={saving} className={NEXT_CLASS}>
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Looks right'}
          {!saving && <ArrowRight className="h-4 w-4" />}
        </button>
      ) : (
        <button type="button" onClick={onSkip} disabled={reading} className={NEXT_CLASS}>
          Skip for now
          <ArrowRight className="h-4 w-4" />
        </button>
      )}
    </div>
  )
}

interface ReadyProfileProps {
  header: ReactNode
  actions: ReactNode
  form: ReactNode
  error: string
}

/** Desktop: brand header with the actions beside it, the form below. Mobile: actions last. */
function ReadyProfile({ header, actions, form, error }: ReadyProfileProps): JSX.Element {
  return (
    <div className="flex flex-col gap-3 lg:grid lg:grid-cols-[1fr_auto] lg:items-center">
      {header}
      <div className="order-last lg:order-none">{actions}</div>
      <div className="space-y-2 lg:col-span-2">
        {form}
        {error && <p className="text-destructive text-xs font-medium">{error}</p>}
      </div>
    </div>
  )
}

/** Step 4: the brand profile, drafted from the site and Google, checked by the owner. */
export function ProfileStep(): JSX.Element {
  const { orgId, siteUrl, companyName, setStep, setPrompts } = useOnboardingWizardStore()
  const { data: session } = useSession()
  const draft = useProfileDraft(orgId)
  const [values, setValues] = useState<ProfileValues>(EMPTY_PROFILE)
  const market = useMarketCompetitors({ orgId, values, setValues })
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

  const actions = (
    <StepActions
      ready={draft.status === 'ready'}
      reading={draft.status === 'reading'}
      saving={saving || market.suggesting}
      onBack={() => setStep('url')}
      onSave={save}
      onSkip={() => setStep('install')}
    />
  )

  if (draft.status === 'ready') {
    return (
      <ReadyProfile
        header={
          <BrandHeader
            name={companyName}
            site={siteKey(siteUrl)}
            sources={profileSources(draft.profile)}
            filled={filledFieldCount(values)}
            total={PROFILE_FIELD_COUNT}
          />
        }
        actions={actions}
        form={
          <ProfileForm
            values={values}
            onChange={market.change}
            disabled={saving}
            suggesting={market.suggesting}
          />
        }
        error={error}
      />
    )
  }

  return (
    <div className="space-y-4">
      {draft.status === 'reading' ? (
        <Reading site={siteKey(siteUrl)} />
      ) : (
        <p className="rounded-md border border-neutral-200 bg-white px-3 py-4 text-center text-xs text-neutral-500">
          We couldn&apos;t build the profile right now. Skip this step; it&apos;s filled in after
          your first analysis and you can edit it under Brand profile.
        </p>
      )}
      {actions}
    </div>
  )
}
