'use client'

import { useState } from 'react'

import { PLAN_FIELD, PLAN_OUTLINE_BUTTON } from '@/features/catalyst/components/plan/plan-styles'
import { PLAN_PROMPT } from '@/features/catalyst/plan/plan-import-text'
import { Check, Copy } from '@/lib/icons'

const COPIED_MS = 2000

interface ImportPasteBoxProps {
  /** "ChatGPT" or "Claude", for the wording. */
  engine: string
  text: string
  onText: (text: string) => void
}

/** Copies the format prompt and confirms for a moment. */
function CopyPromptButton({ engine }: { engine: string }): JSX.Element {
  const [copied, setCopied] = useState(false)
  const copy = (): void => {
    void navigator.clipboard.writeText(PLAN_PROMPT).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), COPIED_MS)
    })
  }
  return (
    <button
      type="button"
      onClick={copy}
      className={`${PLAN_OUTLINE_BUTTON} h-8 text-[12.5px]`}
      title={PLAN_PROMPT}
    >
      {copied ? <Check size={14} strokeWidth={2.2} /> : <Copy size={14} strokeWidth={2} />}
      {copied ? 'Copied' : `Copy a prompt for ${engine}`}
    </button>
  )
}

/** Paste an AI answer: a table or a bulleted / numbered list. */
export function ImportPasteBox({ engine, text, onText }: ImportPasteBoxProps): JSX.Element {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor="plan-paste" className="text-[12px] font-medium text-[var(--cat-ink)]">
          Paste the plan {engine} gave you
        </label>
        <CopyPromptButton engine={engine} />
      </div>
      <textarea
        id="plan-paste"
        autoFocus
        value={text}
        onChange={e => onText(e.target.value)}
        rows={9}
        placeholder={
          'A table or a list works, for example:\n\n1. Fix robots.txt so AI crawlers can read the site\n2. Add FAQPage schema to product pages\n- Get listed on G2 and Capterra'
        }
        className={`${PLAN_FIELD} h-auto resize-y py-2 leading-relaxed`}
      />
      <p className="text-[11.5px] text-[var(--cat-ink-3)]">
        Each row or list item becomes a deliverable. Pillar and owner are read from the text, or
        guessed from the title.
      </p>
    </div>
  )
}
