import { useState, type FormEvent } from 'react'

import { useSaveProfile } from '@/hooks/useAccountSettings'
import type { Profile, ProfileEdits } from '@/lib/api/profile'

import { OUTLINE_BUTTON, SOLID_BUTTON } from '../shared/settings-styles'

import { initialEdits, profileProblem } from './profile-form'
import { ProfileFields } from './ProfileFields'
import { ProfilePhoto } from './ProfilePhoto'

interface ProfileFormProps {
  profile: Profile
  signInName: string
  signInPhoto?: string | null
  /** The boxes stay locked until Edit is clicked. */
  editing: boolean
  /** Lock again, after saving or cancelling. */
  onClose: () => void
}

interface FormButtonsProps {
  problem: string
  saving: boolean
  onCancel: () => void
}

function FormButtons({ problem, saving, onCancel }: FormButtonsProps): JSX.Element {
  return (
    <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
      {problem && (
        <p role="alert" className="mr-auto text-[12px] text-[#b3261e] dark:text-[#ff8a80]">
          {problem}
        </p>
      )}
      <button type="button" className={OUTLINE_BUTTON} disabled={saving} onClick={onCancel}>
        Cancel
      </button>
      <button type="submit" className={SOLID_BUTTON} disabled={saving}>
        {saving ? 'Saving…' : 'Save changes'}
      </button>
    </div>
  )
}

/** The profile in its boxes: filled and locked, or open for changes. */
export function ProfileForm(props: ProfileFormProps): JSX.Element {
  const { profile, signInName, signInPhoto, editing, onClose } = props
  const [edits, setEdits] = useState<ProfileEdits>(() => initialEdits(profile, signInName))
  const [problem, setProblem] = useState('')
  const save = useSaveProfile()

  const onSubmit = (e: FormEvent): void => {
    e.preventDefault()
    const issue = profileProblem(edits)
    setProblem(issue)
    if (!issue) save.mutate(edits, { onSuccess: onClose })
  }

  return (
    <form onSubmit={onSubmit} className="px-5 pb-5">
      <ProfilePhoto
        profile={profile}
        name={`${edits.first_name} ${edits.last_name}`}
        signInPhoto={signInPhoto}
        editing={editing}
      />
      <ProfileFields
        email={profile.email}
        isAgency={profile.account_type === 'agency'}
        edits={edits}
        locked={!editing}
        onChange={(field, value) => setEdits(prev => ({ ...prev, [field]: value }))}
      />
      {editing && (
        <FormButtons
          problem={problem || (save.error?.message ?? '')}
          saving={save.isPending}
          onCancel={onClose}
        />
      )}
    </form>
  )
}
