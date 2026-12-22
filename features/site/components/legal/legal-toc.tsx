import type { LegalSection } from '@/features/site/components/legal/legal-page'

interface LegalTocProps {
  sections: LegalSection[]
}

/** Numbered index of the document's sections; two columns on tablets. */
export function LegalToc({ sections }: LegalTocProps): React.JSX.Element {
  return (
    <nav aria-label="On this page" className="lg:pt-1">
      <p className="text-primary-ink text-[12px] font-semibold tracking-[0.18em] uppercase">
        On this page
      </p>
      <ol className="mt-4 grid gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-1">
        {sections.map((section, index) => (
          <li key={section.id}>
            <a
              href={`#${section.id}`}
              className="text-muted-foreground hover:text-foreground flex gap-2.5 text-sm leading-snug transition-colors"
            >
              <span className="w-5 shrink-0 tabular-nums">{index + 1}.</span>
              {section.title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}
