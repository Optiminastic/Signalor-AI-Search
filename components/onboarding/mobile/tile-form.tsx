import { BrandLogo } from '../brand-logo'
import { ONBOARDING_INPUT_CLASS } from '../input-class'

import type { TileRow } from './tile-draft'

interface TileFormProps {
  row: TileRow
  withLogo: boolean
  urlLabel: string
  urlPlaceholder: string
  /** A new one opens ready to type its name. */
  isNew: boolean
  onChange: (patch: Partial<TileRow>) => void
  onSave: () => void
  onRemove: () => void
}

/** One tile opened: its logo, which follows the website as it's typed, and its two fields. */
export function TileForm(props: TileFormProps): JSX.Element {
  const { row, withLogo, urlLabel, urlPlaceholder, isNew, onChange, onSave, onRemove } = props
  return (
    <form
      onSubmit={e => {
        e.preventDefault()
        onSave()
      }}
      className="space-y-4 pb-2"
    >
      {withLogo && (
        <div className="grid h-[104px] place-items-center">
          <div className="scale-150">
            <BrandLogo site={row.url} name={row.name} size="lg" />
          </div>
        </div>
      )}
      <label className="block">
        <span className="text-foreground mb-1.5 block text-sm font-medium">Name</span>
        <input
          value={row.name}
          autoFocus={isNew}
          enterKeyHint="next"
          onChange={e => onChange({ name: e.target.value })}
          className={ONBOARDING_INPUT_CLASS}
        />
      </label>
      <label className="block">
        <span className="text-foreground mb-1.5 block text-sm font-medium">{urlLabel}</span>
        <input
          value={row.url}
          inputMode="url"
          autoCapitalize="none"
          autoCorrect="off"
          enterKeyHint="done"
          placeholder={urlPlaceholder}
          onChange={e => onChange({ url: e.target.value.replace(/\s/g, '') })}
          className={ONBOARDING_INPUT_CLASS}
        />
      </label>
      {/* Lets the keyboard's own button save. */}
      <button type="submit" hidden />
      {!isNew && (
        <button
          type="button"
          onClick={onRemove}
          className="text-primary-ink h-11 w-full truncate text-[15px] font-semibold"
        >
          Remove {row.name}
        </button>
      )}
    </form>
  )
}
