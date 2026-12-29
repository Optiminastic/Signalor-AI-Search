import type { ProfileEdits } from '@/lib/api/profile'

import { FIELD } from '../shared/settings-styles'

interface ProfileFieldsProps {
  email: string
  isAgency: boolean
  edits: ProfileEdits
  locked: boolean
  onChange: (field: keyof ProfileEdits, value: string) => void
}

interface FieldSpec {
  field: keyof ProfileEdits
  label: string
  max: number
  autoComplete?: string
}

const NAME: FieldSpec[] = [
  { field: 'first_name', label: 'First name', max: 30, autoComplete: 'given-name' },
  { field: 'last_name', label: 'Last name', max: 30, autoComplete: 'family-name' },
]
const AGENCY: FieldSpec[] = [
  { field: 'agency_name', label: 'Agency name', max: 255, autoComplete: 'organization' },
  { field: 'role', label: 'Your role', max: 100, autoComplete: 'organization-title' },
]

const LABEL = 'mb-1 block text-[12px] font-medium text-[var(--cat-ink-2)]'

/** The profile's inputs, two across when the card has room. */
export function ProfileFields({
  email,
  isAgency,
  edits,
  locked,
  onChange,
}: ProfileFieldsProps): JSX.Element {
  const input = ({ field, label, max, ...rest }: FieldSpec): JSX.Element => (
    <label key={field}>
      <span className={LABEL}>{label}</span>
      <input
        type="text"
        value={edits[field]}
        maxLength={max}
        disabled={locked}
        placeholder={locked ? 'Not added yet' : undefined}
        onChange={e => onChange(field, e.target.value)}
        className={FIELD}
        {...rest}
      />
    </label>
  )
  return (
    <div className="grid gap-3.5 @md:grid-cols-2">
      {NAME.map(input)}
      <label className="@md:col-span-2">
        <span className={LABEL}>Email</span>
        <input
          type="email"
          value={email}
          disabled
          className={FIELD}
          title="Your email is how you sign in, so it can't be changed here"
        />
      </label>
      {isAgency && AGENCY.map(input)}
    </div>
  )
}
