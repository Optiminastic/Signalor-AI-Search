'use client'

import { useRef, useState, type ChangeEvent } from 'react'

import { useSavePhoto } from '@/hooks/useAccountSettings'
import type { Profile } from '@/lib/api/profile'
import { formatDate } from '@/lib/format'

import { OUTLINE_BUTTON } from '../shared/settings-styles'

import { PHOTO_ACCEPT, photoProblem } from './profile-form'
import { ProfilePicture } from './ProfilePicture'

interface ProfilePhotoProps {
  profile: Profile
  name: string
  /** The Google account's picture, used until a photo is uploaded. */
  signInPhoto?: string | null
  editing: boolean
}

/** Upload and remove buttons with the limits, or what went wrong, below them. */
function PhotoControls({ canRemove }: { canRemove: boolean }): JSX.Element {
  const input = useRef<HTMLInputElement>(null)
  const [problem, setProblem] = useState('')
  const save = useSavePhoto()

  const onPick = (e: ChangeEvent<HTMLInputElement>): void => {
    const photo = e.target.files?.[0]
    e.target.value = ''
    if (!photo) return
    const issue = photoProblem(photo)
    setProblem(issue)
    if (!issue) save.mutate(photo)
  }
  const message = problem || (save.error?.message ?? '')

  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-2">
        <input ref={input} type="file" accept={PHOTO_ACCEPT} hidden onChange={onPick} />
        <button
          type="button"
          className={OUTLINE_BUTTON}
          disabled={save.isPending}
          onClick={() => input.current?.click()}
        >
          {save.isPending ? 'Saving…' : 'Upload photo'}
        </button>
        {canRemove && (
          <button
            type="button"
            className="px-1 text-[12.5px] font-medium text-[var(--cat-ink-3)] hover:text-[var(--cat-ink)]"
            disabled={save.isPending}
            onClick={() => save.mutate(null)}
          >
            Remove
          </button>
        )}
      </div>
      <PhotoNote problem={message} />
    </div>
  )
}

function PhotoNote({ problem }: { problem: string }): JSX.Element {
  if (!problem) {
    return (
      <p className="mt-1.5 text-[12px] text-[var(--cat-ink-3)]">
        JPG, PNG, WEBP or GIF, up to 2 MB
      </p>
    )
  }
  return (
    <p role="alert" className="mt-1.5 text-[12px] text-[#b3261e] dark:text-[#ff8a80]">
      {problem}
    </p>
  )
}

function WhoAndSince({ profile, name }: { profile: Profile; name: string }): JSX.Element {
  return (
    <div className="min-w-0">
      <p className="truncate text-[15px] font-semibold text-[var(--cat-ink)]">
        {name.trim() || profile.email}
      </p>
      {profile.member_since && (
        <p className="text-[12px] text-[var(--cat-ink-3)]">
          Member since {formatDate(profile.member_since)}
        </p>
      )}
    </div>
  )
}

/** The photo with the person's name, or with upload and remove while editing. */
export function ProfilePhoto({
  profile,
  name,
  signInPhoto,
  editing,
}: ProfilePhotoProps): JSX.Element {
  const canChange = editing && profile.photo_upload_available
  return (
    <div className="mb-5 flex items-center gap-4">
      <ProfilePicture
        src={profile.photo_url ?? signInPhoto ?? null}
        name={name.trim() || profile.email}
      />
      {canChange ? (
        <PhotoControls canRemove={Boolean(profile.photo_url)} />
      ) : (
        <WhoAndSince profile={profile} name={name} />
      )}
    </div>
  )
}
