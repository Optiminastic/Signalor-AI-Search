import { OverviewView } from '@/features/catalyst/components/overview/OverviewView'

/**
 * The Overview: five headline numbers and how the brand compares with its
 * competitors over time. More sections follow once they're agreed.
 */
export function DashboardContent(): JSX.Element {
  return (
    // Not a scroll area: the shell's content panel already scrolls (and leaves room
    // for card shadows). A second overflow-y-auto here gave the page two scrollbars.
    <div className="flex flex-col gap-4 pb-6">
      <OverviewView />
    </div>
  )
}
