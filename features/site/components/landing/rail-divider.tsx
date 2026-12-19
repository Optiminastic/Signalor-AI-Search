import { GridCornerHandles } from '@/features/site/components/landing/home-grid'

/** A hairline across the page rail with corner handles where it meets the rail. */
export function RailDivider(): React.JSX.Element {
  return (
    <div aria-hidden className="border-border relative border-t">
      <GridCornerHandles top />
    </div>
  )
}
