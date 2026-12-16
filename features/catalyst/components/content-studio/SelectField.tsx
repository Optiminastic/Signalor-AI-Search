import { Field } from './Field'
import { INPUT, LABELS } from './settings-patch'

interface SelectFieldProps {
  label: string
  value: string
  options: readonly string[] | Record<string, string>
  onChange: (value: string) => void
}

/** A labelled native select; options are values (labelled via LABELS) or a value → label map. */
export function SelectField({ label, value, options, onChange }: SelectFieldProps): JSX.Element {
  const entries = Array.isArray(options)
    ? options.map(o => [o, LABELS[o] ?? o] as const)
    : Object.entries(options)
  return (
    <Field label={label}>
      <select className={INPUT} value={value} onChange={e => onChange(e.target.value)}>
        {entries.map(([v, text]) => (
          <option key={v} value={v}>
            {text}
          </option>
        ))}
      </select>
    </Field>
  )
}
