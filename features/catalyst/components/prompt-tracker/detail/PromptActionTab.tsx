'use client'

import { useState } from 'react'

import { ResponseTable } from '@/features/catalyst/components/prompt-tracker/detail/ResponseTable'
import { ResponseDialog } from '@/features/catalyst/components/prompt-tracker/ResponseDialog'
import { AnswerBlockPanel } from '@/features/catalyst/components/prompts/AnswerBlockPanel'
import type { PromptEngineResult, TrackedPrompt } from '@/features/catalyst/prompt-tracker-data'

interface PromptActionTabProps {
  item: TrackedPrompt
  slug: string
  results: PromptEngineResult[]
}

/**
 * What the engines said, and what to do about it.
 *
 * The answers are a table rather than a stack of cards: they are compared
 * against each other (which engine mentioned us, whose sources it used), and
 * that only reads at a glance in columns. The full text is one click away.
 */
export function PromptActionTab({ item, slug, results }: PromptActionTabProps): JSX.Element {
  const [open, setOpen] = useState<PromptEngineResult | null>(null)
  return (
    <div className="space-y-4">
      <ResponseTable results={results} onOpen={setOpen} />
      {/* Drafting is a billed call, so it only runs when the user asks. */}
      <AnswerBlockPanel slug={slug} trackId={item.id} promptText={item.prompt} />
      {open && (
        <ResponseDialog
          result={open}
          slug={slug}
          trackId={item.id}
          promptText={item.prompt}
          onClose={() => setOpen(null)}
        />
      )}
    </div>
  )
}
