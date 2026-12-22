import { ToolSection } from '@/features/site/components/tools/tool-section'
import type { TrackerEngine } from '@/features/site/lib/ai-visibility-trackers'

interface TrackerExplainerProps {
  engine: TrackerEngine
}

/** How the engine builds answers, beside the table of what we measure. */
export function TrackerExplainer({ engine }: TrackerExplainerProps): React.JSX.Element {
  return (
    <ToolSection
      id="tracker-how"
      eyebrow="How it works"
      title={`How ${engine.name} finds and shows answers`}
    >
      <div className="grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-14">
        <div className="text-muted-foreground space-y-4 text-base leading-relaxed">
          {engine.how.map(paragraph => (
            <p key={paragraph.slice(0, 32)}>{paragraph}</p>
          ))}
        </div>
        <div>
          <h3 className="text-foreground text-[17px] font-semibold tracking-tight">
            {engine.table.title}
          </h3>
          <div className="ring-border mt-4 overflow-hidden rounded-xl bg-white ring-1">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted/50 text-muted-foreground text-[12px]">
                <tr>
                  <th scope="col" className="px-4 py-2.5 font-semibold">
                    What we track
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-semibold">
                    What it tells you
                  </th>
                </tr>
              </thead>
              <tbody className="divide-border divide-y">
                {engine.table.rows.map(([metric, meaning]) => (
                  <tr key={metric}>
                    <th
                      scope="row"
                      className="text-foreground px-4 py-3 align-top font-medium sm:whitespace-nowrap"
                    >
                      {metric}
                    </th>
                    <td className="text-muted-foreground px-4 py-3 leading-relaxed">{meaning}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </ToolSection>
  )
}
