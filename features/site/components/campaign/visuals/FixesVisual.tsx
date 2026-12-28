import {
  SAMPLE_FIXES,
  type FixRow,
} from '@/features/site/components/campaign/visuals/visual-sample'
import { VisualCard } from '@/features/site/components/campaign/visuals/VisualCard'
import { SAMPLE_PILLARS } from '@/features/site/components/home/bento/bento-sample'
import { PillarRows } from '@/features/site/components/home/bento/PillarRows'

/** The five GEO pillars; AI visibility is measured apart from them. */
const GEO_PILLARS = SAMPLE_PILLARS.filter(pillar => pillar.name !== 'AI visibility')

interface FixesVisualProps {
  fixes?: readonly FixRow[]
}

/** The five pillar scores, then the drafted fixes waiting for a yes. */
export function FixesVisual({ fixes = SAMPLE_FIXES }: FixesVisualProps): JSX.Element {
  return (
    <VisualCard title="GEO pillars">
      <div className="mt-4">
        <PillarRows pillars={GEO_PILLARS} />
      </div>
      <p className="text-muted-foreground border-border mt-5 border-t pt-4 text-[13px]">
        Fix first
      </p>
      <ul className="mt-2.5 flex flex-col gap-2">
        {fixes.map(fix => (
          <li
            key={fix.title}
            className="border-border flex flex-col gap-3 rounded-xl border p-3 @xs:flex-row @xs:items-center @xs:justify-between"
          >
            <div className="min-w-0">
              <p className="text-foreground text-[13px] leading-snug font-medium">{fix.title}</p>
              <p className="text-muted-foreground mt-0.5 text-[12px]">{fix.detail}</p>
            </div>
            <span className="bg-foreground text-background shrink-0 rounded-lg px-3 py-1.5 text-center text-[12.5px] font-semibold">
              Approve
            </span>
          </li>
        ))}
      </ul>
    </VisualCard>
  )
}
