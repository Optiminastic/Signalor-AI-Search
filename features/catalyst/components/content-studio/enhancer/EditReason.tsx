import type { PageSection, SectionEdit } from '@/lib/api/content-sections'
import type { EditChoice } from '@/stores/useEnhancerChoicesStore'

import { impactOf, reasonFor } from './edit-impact'

interface EditReasonProps {
  section: PageSection
  edit: SectionEdit
  choice: EditChoice
}

/** Under a change: why the line should change and what the change does for the page. */
export function EditReason({ section, edit, choice }: EditReasonProps): JSX.Element {
  const why = reasonFor(edit, section)
  return (
    <div className="ml-4 flex flex-col gap-1 rounded-md bg-[var(--cat-hover)] px-2.5 py-2 text-[12px] leading-relaxed">
      {why && (
        <p className="text-[var(--cat-ink-2)]">
          <span className="font-semibold text-[var(--cat-ink)]">Why: </span>
          {why}
        </p>
      )}
      <div className="text-[var(--cat-ink-2)]">
        <span className="font-semibold text-[var(--cat-ink)]">Impact: </span>
        {impactOf(edit, choice).join(' ')}
      </div>
    </div>
  )
}
