'use client'

import { useState } from 'react'

import { CopyButton } from '@/features/catalyst/components/CopyButton'
import { Segmented } from '@/features/catalyst/components/overview/Segmented'
import { PLAN_OUTLINE_BUTTON } from '@/features/catalyst/components/plan/plan-styles'
import {
  codeNote,
  isMarkup,
  type ReadyCode as Code,
} from '@/features/catalyst/components/tasks/detail/ready-code'
import { ExternalLink } from '@/lib/icons'

const VALIDATOR = 'https://validator.schema.org/'

function ValidatorLink(): JSX.Element {
  return (
    <a
      href={VALIDATOR}
      target="_blank"
      rel="noreferrer"
      className={`${PLAN_OUTLINE_BUTTON} self-start`}
    >
      Test it on schema.org
      <ExternalLink size={13} aria-hidden />
    </a>
  )
}

interface ReadyCodeProps {
  findingCode: string
  /** At least one. */
  options: Code[]
}

/** The code for this fix, on the platform the site is built with. */
export function ReadyCode({ findingCode, options }: ReadyCodeProps): JSX.Element {
  const [platform, setPlatform] = useState(options[0].platform)
  const shown = options.find(o => o.platform === platform) ?? options[0]
  const note = codeNote(findingCode, shown.code)
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {options.length > 1 ? (
          <Segmented
            label="Platform"
            options={options.map(o => ({ value: o.platform, label: o.label }))}
            value={shown.platform}
            onChange={setPlatform}
          />
        ) : (
          <span className="text-[13px] font-medium text-[var(--cat-ink)]">{shown.label}</span>
        )}
        <CopyButton text={shown.code} label="Copy code" />
      </div>
      <p className="text-[13px] text-[var(--cat-ink-2)]">{shown.where}</p>
      <pre
        tabIndex={0}
        aria-label={`Code for ${shown.label}`}
        className="overflow-x-auto rounded-xl border border-[var(--cat-border)] bg-[var(--cat-hover)]/60 p-4 font-mono text-[12.5px] leading-relaxed text-[var(--cat-ink)]"
      >
        {shown.code}
      </pre>
      {note && <p className="text-[12.5px] text-[var(--cat-ink-2)]">{note}</p>}
      {isMarkup(findingCode) && <ValidatorLink />}
    </div>
  )
}
