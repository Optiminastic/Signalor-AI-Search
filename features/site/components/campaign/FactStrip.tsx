import type { Fact } from '@/features/site/components/campaign/content'
import { HOME_CONTAINER } from '@/features/site/components/home/home-styles'

interface FactStripProps {
  facts: readonly Fact[]
  /** Small print under the figures. */
  note?: string
}

/** A ruled row of large figures with a label under each. */
export function FactStrip({ facts, note }: FactStripProps): JSX.Element {
  return (
    <div className={HOME_CONTAINER}>
      <dl className="border-border grid grid-cols-2 gap-x-6 border-y lg:grid-cols-4">
        {facts.map(fact => (
          <div key={fact.label} className="flex flex-col gap-1 py-6">
            <dt className="text-muted-foreground order-2 text-[13px]">{fact.label}</dt>
            <dd className="text-foreground order-1 text-3xl font-semibold tracking-tight tabular-nums">
              {fact.value}
            </dd>
          </div>
        ))}
      </dl>
      {note && <p className="text-muted-foreground mt-3 text-[13px]">{note}</p>}
    </div>
  )
}
