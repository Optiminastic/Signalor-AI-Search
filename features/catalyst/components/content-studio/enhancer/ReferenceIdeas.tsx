import type { PageReferences } from '@/lib/api/content-sections'

import { ReferenceIdea } from './ReferenceIdea'

interface ReferenceIdeasProps {
  /** Null on scans saved before ideas existed. */
  references: PageReferences | null | undefined
}

function emptyText(references: PageReferences | null | undefined): string {
  if (!references) return 'Rescan this page to get ideas from the pages AI engines cite.'
  if (references.pages.length === 0) {
    return "AI engines didn't cite any page we could read for this page's buyer questions yet."
  }
  return 'The cited pages cover nothing this page is missing.'
}

/** Additions learned from the pages AI engines cite for this page's buyer questions. */
export function ReferenceIdeas({ references }: ReferenceIdeasProps): JSX.Element {
  const ideas = references?.ideas ?? []
  return (
    <section className="rounded-xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] px-4 pt-3.5 pb-1">
      <h3 className="text-[14px] font-semibold text-[var(--cat-ink)]">Ideas from pages AI cites</h3>
      <p className="mt-0.5 text-[12px] text-[var(--cat-ink-3)]">
        {references && references.pages.length > 0
          ? `What the pages AI engines cite for "${references.prompts[0] ?? 'your buyer questions'}" have and this page doesn't. Written from your own facts, never copied.`
          : 'Learned from the pages AI engines cite for this page’s buyer questions.'}
      </p>
      {ideas.length === 0 ? (
        <p className="py-3 text-[12.5px] text-[var(--cat-ink-3)]">{emptyText(references)}</p>
      ) : (
        <ul className="divide-y divide-[var(--cat-border-soft)]">
          {ideas.map(idea => (
            <ReferenceIdea key={idea.title} idea={idea} />
          ))}
        </ul>
      )}
    </section>
  )
}
