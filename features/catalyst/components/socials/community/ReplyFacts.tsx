'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useParams } from 'next/navigation'
import { useState } from 'react'

import { CONTROL_CHIP } from '@/features/catalyst/components/control-styles'
import { saveReplyFacts } from '@/lib/api/agent-mode-community-replies'
import { ChevronDown } from '@/lib/icons'
import { queryKeys } from '@/lib/query-keys'

interface ReplyFactsProps {
  facts: string
}

interface FactsEditorProps {
  facts: string
  onSaved: () => void
}

const MAX_FACTS = 3000
const SMALL_CHIP = `${CONTROL_CHIP} !h-[28px] !px-2.5 !text-[12px]`
const PLACEHOLDER =
  'What you make, how you make it, minimum order, typical prices, turnaround, where you are, who you work with.'

function FactsEditor({ facts, onSaved }: FactsEditorProps): JSX.Element {
  const params = useParams()
  const orgSlug = typeof params?.slug === 'string' ? params.slug : ''
  const queryClient = useQueryClient()
  const [text, setText] = useState(facts)
  const saving = useMutation({
    mutationFn: (next: string) => saveReplyFacts(orgSlug, next),
    onSuccess: () => {
      onSaved()
      void queryClient.invalidateQueries({ queryKey: queryKeys.agentMode.all(orgSlug) })
    },
  })
  return (
    <div className="flex flex-col gap-1.5">
      <textarea
        value={text}
        rows={6}
        maxLength={MAX_FACTS}
        placeholder={PLACEHOLDER}
        onChange={e => setText(e.target.value)}
        aria-label="Business facts for replies"
        className="w-full resize-y rounded-lg border border-[var(--cat-border)] bg-[var(--cat-card)] p-2 text-[12.5px] leading-relaxed text-[var(--cat-ink)] outline-none placeholder:text-[var(--cat-ink-3)] focus:ring-1 focus:ring-[var(--cat-ink-3)]"
      />
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          className={SMALL_CHIP}
          disabled={saving.isPending || text === facts}
          onClick={() => saving.mutate(text)}
        >
          {saving.isPending ? 'Saving…' : 'Save facts'}
        </button>
        <span className="text-[11.5px] text-[var(--cat-ink-3)]">
          Drafts state only these facts about your business. Trade know-how comes from the writer.
        </span>
      </div>
    </div>
  )
}

/** "Business facts for replies": what the reply writer may say about the business. */
export function ReplyFacts({ facts }: ReplyFactsProps): JSX.Element {
  const [open, setOpen] = useState(!facts)
  const summary = facts
    ? `${facts.split('\n').filter(Boolean).length} lines`
    : 'not set yet: replies will be vague'
  return (
    <div className="flex flex-col gap-1.5 text-[12px]">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="inline-flex w-fit items-center gap-1 text-[var(--cat-ink-3)] hover:text-[var(--cat-ink)]"
      >
        Business facts for replies: <span className="text-[var(--cat-ink-2)]">{summary}</span>
        <ChevronDown size={12} className={`transition-transform ${open ? '' : '-rotate-90'}`} />
      </button>
      {open && <FactsEditor facts={facts} onSaved={() => setOpen(false)} />}
    </div>
  )
}
