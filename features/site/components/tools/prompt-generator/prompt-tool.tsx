'use client'

import { useState } from 'react'

import { ArrowRight } from '@/features/site/components/icons'
import { PromptField } from '@/features/site/components/tools/prompt-generator/prompt-field'
import { PromptResults } from '@/features/site/components/tools/prompt-generator/prompt-results'
import { Button } from '@/features/site/components/ui/button'
import type { PromptGroup, PromptInput } from '@/features/site/lib/prompt-generator'
import { generatePrompts } from '@/features/site/lib/prompt-generator'

type FieldKey = keyof PromptInput

const FIELDS: Array<{ key: FieldKey; label: string; placeholder: string; required: boolean }> = [
  { key: 'brand', label: 'Brand name', placeholder: 'Acme', required: true },
  { key: 'category', label: 'Product category', placeholder: 'running shoe', required: true },
  { key: 'customer', label: 'Who is your customer', placeholder: 'beginners', required: true },
  { key: 'competitor', label: 'A competitor', placeholder: 'Bolt', required: false },
  { key: 'location', label: 'Country or city', placeholder: 'United Kingdom', required: false },
]

const EMPTY: PromptInput = { brand: '', category: '', customer: '', competitor: '', location: '' }

// Shown greyed out until the visitor generates their own set.
const EXAMPLE: PromptGroup[] =
  generatePrompts({
    brand: 'Acme',
    category: 'running shoe',
    customer: 'beginners',
    competitor: 'Bolt',
  }) ?? []

/** The tool card: the form on the left, the generated prompts on the right. */
export function PromptTool(): React.JSX.Element {
  const [values, setValues] = useState<PromptInput>(EMPTY)
  const [groups, setGroups] = useState<PromptGroup[] | null>(null)
  const ready = Boolean(values.brand.trim() && values.category.trim() && values.customer.trim())

  function submit(e: React.FormEvent): void {
    e.preventDefault()
    setGroups(generatePrompts(values))
  }

  return (
    <div className="ring-border mx-auto grid max-w-5xl overflow-hidden rounded-2xl bg-white text-left shadow-sm ring-1 shadow-black/5 lg:grid-cols-[1fr_1.15fr]">
      <form
        onSubmit={submit}
        className="bg-muted/40 border-border flex flex-col gap-4 border-b p-5 sm:p-6 lg:border-r lg:border-b-0"
      >
        <p className="text-muted-foreground text-[11px] font-semibold tracking-[0.14em] uppercase">
          Describe your business
        </p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          {FIELDS.map(field => (
            <PromptField
              key={field.key}
              label={field.label}
              placeholder={field.placeholder}
              required={field.required}
              value={values[field.key] ?? ''}
              onChange={value => setValues(prev => ({ ...prev, [field.key]: value }))}
            />
          ))}
        </div>
        <Button
          type="submit"
          disabled={!ready}
          className="bg-primary-strong mt-auto h-11 rounded-md px-4 text-sm font-semibold text-white hover:brightness-110"
        >
          Generate prompts
          <ArrowRight className="ml-1.5 h-4 w-4" aria-hidden />
        </Button>
      </form>
      <div aria-live="polite">
        <PromptResults groups={groups ?? EXAMPLE} example={!groups} />
      </div>
    </div>
  )
}
