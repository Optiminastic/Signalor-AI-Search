'use client'

import { useState } from 'react'

import { ArrowRight, Lightbulb } from '@/features/site/components/icons'
import { PromptField } from '@/features/site/components/tools/prompt-generator/prompt-field'
import { PromptResults } from '@/features/site/components/tools/prompt-generator/prompt-results'
import { Button } from '@/features/site/components/ui/button'
import type { PromptGroup, PromptInput } from '@/features/site/lib/prompt-generator'
import { generatePrompts } from '@/features/site/lib/prompt-generator'

type FieldKey = keyof PromptInput

interface FieldSpec {
  key: FieldKey
  label: string
  placeholder: string
  wide?: boolean
}

const REQUIRED: FieldSpec[] = [
  { key: 'brand', label: 'Brand name', placeholder: 'Acme', wide: true },
  { key: 'category', label: 'Product category', placeholder: 'running shoe' },
  { key: 'customer', label: 'Who is your customer', placeholder: 'beginners' },
]

const OPTIONAL: FieldSpec[] = [
  { key: 'competitor', label: 'A competitor', placeholder: 'Bolt' },
  { key: 'location', label: 'Country or city', placeholder: 'United Kingdom' },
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

const STRIP = 'border-border flex h-12 items-center justify-between gap-3 border-b px-5'
const STRIP_LABEL = 'text-muted-foreground text-[11px] font-semibold tracking-[0.14em] uppercase'

/** The tool card: the form on the left, the generated prompts on the right. */
export function PromptTool(): React.JSX.Element {
  const [values, setValues] = useState<PromptInput>(EMPTY)
  const [groups, setGroups] = useState<PromptGroup[] | null>(null)
  const ready = Boolean(values.brand.trim() && values.category.trim() && values.customer.trim())

  function submit(e: React.FormEvent): void {
    e.preventDefault()
    setGroups(generatePrompts(values))
  }

  function fields(specs: FieldSpec[], required: boolean): React.JSX.Element[] {
    return specs.map(spec => (
      <div key={spec.key} className={spec.wide ? 'sm:col-span-2' : undefined}>
        <PromptField
          label={spec.label}
          placeholder={spec.placeholder}
          required={required}
          showOptional={false}
          value={values[spec.key] ?? ''}
          onChange={value => setValues(prev => ({ ...prev, [spec.key]: value }))}
        />
      </div>
    ))
  }

  return (
    <div className="ring-border mx-auto grid max-w-5xl overflow-hidden rounded-2xl bg-white text-left shadow-sm ring-1 shadow-black/5 lg:grid-cols-[1fr_1.1fr]">
      <form
        onSubmit={submit}
        className="bg-muted/40 border-border flex flex-col border-b lg:border-r lg:border-b-0"
      >
        <div className={STRIP}>
          <p className={STRIP_LABEL}>Describe your business</p>
          <p className="text-muted-foreground text-[12px]">3 required</p>
        </div>
        <div className="flex flex-1 flex-col gap-5 p-5">
          <div className="grid gap-4 sm:grid-cols-2">{fields(REQUIRED, true)}</div>
          <div>
            <p className="text-muted-foreground mb-3 flex items-center gap-3 text-[12px] font-medium">
              Optional · makes the prompts more specific
              <span className="bg-border h-px flex-1" aria-hidden />
            </p>
            <div className="grid gap-4 sm:grid-cols-2">{fields(OPTIONAL, false)}</div>
          </div>
          <Button
            type="submit"
            disabled={!ready}
            className="bg-primary-strong h-11 w-full rounded-md px-4 text-sm font-semibold text-white hover:brightness-110"
          >
            Generate prompts
            <ArrowRight className="ml-1.5 h-4 w-4" aria-hidden />
          </Button>
          <div className="ring-border mt-auto flex gap-3 rounded-lg bg-white p-4 ring-1">
            <Lightbulb className="text-primary-ink mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            <p className="text-muted-foreground text-[13px] leading-relaxed">
              Use the words your customers use. &ldquo;Trail running shoe&rdquo; gives sharper
              prompts than &ldquo;footwear&rdquo;. Nothing you type is stored.
            </p>
          </div>
        </div>
      </form>
      <div aria-live="polite">
        <PromptResults groups={groups ?? EXAMPLE} example={!groups} />
      </div>
    </div>
  )
}
