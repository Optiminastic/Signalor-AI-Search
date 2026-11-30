'use client'

import { CopyButton } from '@/features/catalyst/components/CopyButton'
import { PLAN_FIELD } from '@/features/catalyst/components/plan/plan-styles'
import { PLAN_PROMPT } from '@/features/catalyst/plan/plan-import-text'

interface ImportPasteBoxProps {
  /** "ChatGPT" or "Claude", for the wording. */
  engine: string
  text: string
  onText: (text: string) => void
}

/** Paste an AI answer: a table or a bulleted / numbered list. */
export function ImportPasteBox({ engine, text, onText }: ImportPasteBoxProps): JSX.Element {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor="plan-paste" className="text-[12px] font-medium text-[var(--cat-ink)]">
          Paste the plan {engine} gave you
        </label>
        <CopyButton text={PLAN_PROMPT} label={`Copy a prompt for ${engine}`} />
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
