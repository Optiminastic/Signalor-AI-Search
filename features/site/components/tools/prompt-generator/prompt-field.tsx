import { PROMPT_FIELD_MAX } from '@/features/site/lib/prompt-generator'

interface PromptFieldProps {
  label: string
  placeholder: string
  required: boolean
  /** Hide the "(optional)" tag when the group heading already says so. */
  showOptional?: boolean
  value: string
  onChange: (value: string) => void
}

const INPUT =
  'bg-card ring-border focus:ring-primary/50 text-foreground placeholder:text-muted-foreground/70 h-10 w-full rounded-md px-3 text-sm shadow-sm ring-1 shadow-black/5 focus:ring-2 focus:outline-none'

/** One labelled text input in the prompt generator form. */
export function PromptField({
  label,
  placeholder,
  required,
  showOptional = true,
  value,
  onChange,
}: PromptFieldProps): React.JSX.Element {
  const id = `prompt-${label.toLowerCase().replace(/[^a-z]+/g, '-')}`
  return (
    <div>
      <label htmlFor={id} className="text-foreground mb-1.5 block text-[13px] font-medium">
        {label}
        {!required && showOptional && (
          <span className="text-muted-foreground font-normal"> (optional)</span>
        )}
      </label>
      <input
        id={id}
        type="text"
        required={required}
        maxLength={PROMPT_FIELD_MAX}
        placeholder={placeholder}
        value={value}
        onChange={e => onChange(e.target.value)}
        className={INPUT}
      />
    </div>
  )
}
