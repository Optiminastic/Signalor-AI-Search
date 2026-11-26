import { OverviewView } from '@/features/catalyst/components/overview/OverviewView'

/**
 * The Overview: five headline numbers and how the brand compares with its
 * competitors over time. More sections follow once they're agreed.
 */
export function DashboardContent(): JSX.Element {
  return (
    // shrink-0 on every section: in this fixed-height scroll column a flex child would
    // otherwise be squeezed to fit (and its overflow clipping would hide its content).
    <div className="-mx-3 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-3 pb-6 [&>*]:shrink-0">
      <OverviewView />
    </div>
  )
}
