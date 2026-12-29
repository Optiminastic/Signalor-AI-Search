import { initialsOf } from './profile-form'

interface ProfilePictureProps {
  src: string | null
  name: string
}

/** The profile photo, or initials until there is one. */
export function ProfilePicture({ src, name }: ProfilePictureProps): JSX.Element {
  if (!src) {
    return (
      <span className="grid size-[60px] shrink-0 place-items-center rounded-full bg-[#e04a3d] text-[21px] font-semibold text-white">
        {initialsOf(name)}
      </span>
    )
  }
  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={src}
      alt="Your profile"
      referrerPolicy="no-referrer"
      className="size-[60px] shrink-0 rounded-full object-cover"
    />
  )
}
