'use client'

import type { ReactNode } from 'react'

import { maxProducts } from '@/lib/api/brand-profile'
import { ArrowLeft, ArrowRight, Loader2 } from '@/lib/icons'
import { siteKey, useOnboardingWizardStore } from '@/stores/useOnboardingWizardStore'

import { BrandHeader } from './brand-header'
import { filledFieldCount, PROFILE_FIELD_COUNT, profileSources } from './profile-fields'
import { ProfileForm } from './profile-form'
import { useProfileEditor } from './use-profile-editor'

const BACK_CLASS =
  'shadow-input text-foreground flex h-10 flex-1 sm:w-28 sm:flex-none items-center justify-center gap-1.5 rounded-md border border-neutral-200 bg-white text-[13px] font-medium transition hover:bg-neutral-50'
const NEXT_CLASS =
  'auth-cta-btn flex h-10 flex-[2] sm:w-52 sm:flex-none items-center justify-center gap-1.5 rounded-md text-[15px] font-medium text-white disabled:cursor-not-allowed disabled:opacity-50'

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
    <div className="flex gap-2 sm:justify-between">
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

/** Brand header, the form, then the buttons in a bar across the bottom. */
function ReadyProfile({ header, actions, form, error }: ReadyProfileProps): JSX.Element {
  return (
    <div className="space-y-3">
      {header}
      {form}
      {error && <p className="text-destructive text-xs font-medium">{error}</p>}
      <div className="border-t border-neutral-200 pt-4">{actions}</div>
    </div>
  )
}

/** Step 3: the brand profile, drafted from the site and Google, checked by the owner. */
export function ProfileStep(): JSX.Element {
  const { siteUrl, companyName, setStep } = useOnboardingWizardStore()
  const { draft, values, change, suggesting, saving, error, save } = useProfileEditor()

  const saveAndContinue = async (): Promise<void> => {
    if (await save()) setStep('prompts')
  }

  const actions = (
    <StepActions
      ready={draft.status === 'ready'}
      reading={draft.status === 'reading'}
      saving={saving || suggesting}
      onBack={() => setStep('url')}
      onSave={saveAndContinue}
      onSkip={() => setStep('prompts')}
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
            onChange={change}
            disabled={saving}
            suggesting={suggesting}
            maxProducts={maxProducts(draft.profile)}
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
