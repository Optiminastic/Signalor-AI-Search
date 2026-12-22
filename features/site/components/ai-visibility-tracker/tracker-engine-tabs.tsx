import Link from 'next/link'

import { GridCornerHandles } from '@/features/site/components/landing/home-grid'
import type { TrackerSlug } from '@/features/site/lib/ai-visibility-trackers'
import { TRACKER_ENGINES, trackerPath } from '@/features/site/lib/ai-visibility-trackers'
import { cn } from '@/features/site/lib/utils'

interface TrackerEngineTabsProps {
  current: TrackerSlug
}

/** Row of links between the six engine pages; scrolls sideways on phones. */
export function TrackerEngineTabs({ current }: TrackerEngineTabsProps): React.JSX.Element {
  return (
    <nav aria-label="AI engines" className="border-border relative border-b">
      <GridCornerHandles bottom />
      <ul className="flex gap-2 overflow-x-auto px-6 py-3.5 lg:justify-center lg:px-12">
        {TRACKER_ENGINES.map(engine => {
          const active = engine.slug === current
          return (
            <li key={engine.slug} className="shrink-0">
              <Link
                href={trackerPath(engine.slug)}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-sm font-medium whitespace-nowrap transition',
                  active
                    ? 'bg-primary-strong text-white shadow-sm'
                    : 'ring-border text-foreground hover:bg-muted/50 bg-white ring-1',
                )}
              >
                {engine.name}
                {engine.status === 'soon' && (
                  <span
                    className={cn(
                      'rounded-full px-1.5 text-[10px] font-semibold uppercase',
                      active ? 'bg-white/20 text-white' : 'bg-warning/10 text-warning',
                    )}
                  >
                    Soon
                  </span>
                )}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
