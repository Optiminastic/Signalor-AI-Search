import { UnlockButton } from '@/features/catalyst/components/access/UnlockButton'

/** The plans button at a height that is easy to tap. */
export function PhoneUnlock({ label }: { label: string }): JSX.Element {
  return (
    <span className="[&_button]:h-11 [&_button]:px-5 [&_button]:text-[15px]">
      <UnlockButton label={label} />
    </span>
  )
}
