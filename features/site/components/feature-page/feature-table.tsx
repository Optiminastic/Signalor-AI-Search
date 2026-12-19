import { ToolSection } from '@/features/site/components/tools/tool-section'
import type { TableBlock } from '@/features/site/lib/feature-pages/types'

interface FeatureTableProps {
  block: TableBlock
}

/** A comparison or reference table; scrolls sideways on narrow screens. */
export function FeatureTable({ block }: FeatureTableProps): React.JSX.Element {
  return (
    <ToolSection id={block.id} eyebrow={block.eyebrow} title={block.title} intro={block.intro}>
      <div className="ring-border overflow-x-auto rounded-xl bg-white ring-1">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="bg-muted/50 text-muted-foreground text-[12px]">
            <tr>
              {block.head.map(cell => (
                <th key={cell} scope="col" className="px-4 py-2.5 font-semibold">
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-border divide-y">
            {block.rows.map(([first, ...rest]) => (
              <tr key={first}>
                <th scope="row" className="text-foreground px-4 py-3 align-top font-medium">
                  {first}
                </th>
                {rest.map((cell, index) => (
                  <td
                    key={index}
                    className="text-muted-foreground px-4 py-3 align-top leading-relaxed"
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ToolSection>
  )
}
