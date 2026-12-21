'use client'

import Link from 'next/link'

import type { ChangeRow } from '@/features/catalyst/overview-citation-changes'
import { sourceAction } from '@/features/catalyst/source-action'
import { useBrandPath } from '@/hooks/useBrandPath'

interface SourceNextStepProps {
  row: Pick<ChangeRow, 'isBrand' | 'isCompetitor'>
}

/** "Compare" for a competitor, "Get listed" for any other site, nothing for your own. */
export function SourceNextStep({ row }: SourceNextStepProps): JSX.Element | null {
  const brandPath = useBrandPath()
  const action = sourceAction(row)
  if (!action) return null
  return (
    <Link
      href={`${brandPath(action.page)}${action.query}`}
      className="text-[12.5px] font-medium whitespace-nowrap text-[var(--cat-ink)] underline-offset-2 hover:underline"
    >
      {action.label}
    </Link>
  )
}
