import Link from 'next/link'

import { GridCornerHandles } from '@/features/site/components/landing/home-grid'
import { FEATURE_TABS } from '@/features/site/lib/feature-pages/registry'
import { cn } from '@/features/site/lib/utils'

interface FeatureTabsProps {
  current: string
}

/** Row of links between the four feature pages; scrolls sideways on phones. */
export function FeatureTabs({ current }: FeatureTabsProps): React.JSX.Element {
  return (
    <nav aria-label="Features" className="border-border relative border-b">
      <GridCornerHandles bottom />
      <ul className="flex gap-2 overflow-x-auto px-6 py-3.5 lg:justify-center lg:px-12">
        {FEATURE_TABS.map(tab => {
          const active = tab.path === current
          return (
            <li key={tab.path} className="shrink-0">
              <Link
                href={tab.path}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'inline-flex h-9 items-center rounded-full px-4 text-sm font-medium whitespace-nowrap transition',
                  active
                    ? 'bg-primary-strong text-white shadow-sm'
                    : 'ring-border text-foreground hover:bg-muted/50 bg-white ring-1',
                )}
              >
                {tab.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
