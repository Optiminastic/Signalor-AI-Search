'use client'

import { useState } from 'react'

import { ArrowRight } from '@/features/site/components/icons'
import { CodePanel } from '@/features/site/components/tools/code-panel'
import { Button } from '@/features/site/components/ui/button'
import type { PromptInput } from '@/features/site/lib/prompt-generator'
import {
  formatPromptSet,
  generatePrompts,
  PROMPT_FIELD_MAX,
} from '@/features/site/lib/prompt-generator'

type FieldKey = keyof PromptInput

interface FieldSpec {
  key: FieldKey
  label: string
  placeholder: string
  required: boolean
}

const FIELDS: FieldSpec[] = [
  { key: 'brand', label: 'Brand name', placeholder: 'Acme', required: true },
  { key: 'category', label: 'Product category', placeholder: 'running shoe', required: true },
  { key: 'customer', label: 'Who is your customer', placeholder: 'beginners', required: true },
  { key: 'competitor', label: 'A competitor', placeholder: 'Optional', required: false },
  { key: 'location', label: 'Country or city', placeholder: 'Optional', required: false },
]

const EMPTY: PromptInput = { brand: '', category: '', customer: '', competitor: '', location: '' }

const INPUT =
  'bg-card ring-border focus:ring-primary/50 text-foreground placeholder:text-muted-foreground h-10 w-full rounded-md px-3 text-sm shadow-sm ring-1 shadow-black/5 focus:ring-2 focus:outline-none'

interface FieldProps {
  spec: FieldSpec
  value: string
  onChange: (value: string) => void
}

function Field({ spec, value, onChange }: FieldProps): React.JSX.Element {
  const id = `prompt-${spec.key}`
  return (
    <div className={spec.key === 'brand' ? 'sm:col-span-2' : undefined}>
      <label htmlFor={id} className="text-foreground mb-1.5 block text-[13px] font-medium">
        {spec.label}
        {!spec.required && <span className="text-muted-foreground font-normal"> (optional)</span>}
      </label>
      <input
        id={id}
        type="text"
        required={spec.required}
        maxLength={PROMPT_FIELD_MAX}
        placeholder={spec.placeholder}
        value={value}
        onChange={e => onChange(e.target.value)}
        className={INPUT}
      />
    </div>
  )
}

/** Brand, category and customer in; a copyable set of tracking prompts out. */
export function AiPromptGeneratorInline(): React.JSX.Element {
  const [values, setValues] = useState<PromptInput>(EMPTY)
  const [output, setOutput] = useState<string | null>(null)
  const ready = Boolean(values.brand.trim() && values.category.trim() && values.customer.trim())

  function submit(e: React.FormEvent): void {
    e.preventDefault()
    const groups = generatePrompts(values)
    setOutput(groups ? formatPromptSet(groups) : null)
  }

  return (
    <div className="w-full">
      <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
        {FIELDS.map(spec => (
          <Field
            key={spec.key}
            spec={spec}
            value={values[spec.key] ?? ''}
            onChange={value => setValues(prev => ({ ...prev, [spec.key]: value }))}
          />
        ))}
        <Button
          type="submit"
          disabled={!ready}
          className="bg-primary-strong h-10 rounded-md px-4 text-sm font-semibold text-white hover:brightness-110 sm:col-span-2"
        >
          Generate prompts
          <ArrowRight className="ml-1.5 h-4 w-4" aria-hidden />
        </Button>
      </form>
      <div aria-live="polite">
        {output && (
          <div className="mt-5 space-y-3">
            <p className="text-muted-foreground text-sm">
              Suggestions built from what you entered. Edit them to match how your customers speak,
              then track them.
            </p>
            <CodePanel filename="prompts.txt" code={output} />
          </div>
        )}
      </div>
    </div>
  )
}
