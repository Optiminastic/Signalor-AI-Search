import Link from 'next/link'

import { ArrowUpRight } from '@/features/site/components/icons'
import { ToolSection } from '@/features/site/components/tools/tool-section'
import { Stagger, StaggerItem } from '@/features/site/components/motion/stagger'

export interface ExploreLink {
  href: string
  title: string
  description: string
}

/** Internal links to sibling tools at the end of a free-tool page. */
interface KeepExploringProps {
  links: ExploreLink[]
  title?: string
  eyebrow?: string
}

export function KeepExploring({
  links,
  title = 'More free tools',
  eyebrow = 'Keep exploring',
}: KeepExploringProps): React.JSX.Element {
  return (
    <ToolSection id="keep-exploring" eyebrow={eyebrow} title={title} revealBody={false}>
      <Stagger as="ul" className="grid gap-4 sm:grid-cols-3">
        {links.map(link => (
          <StaggerItem as="li" key={link.href}>
            <Link
              href={link.href}
              className="group flex h-full flex-col rounded-xl border border-black/8 bg-white p-5 transition hover:-translate-y-0.5 hover:border-black/12 hover:shadow-md hover:shadow-black/5"
            >
              <span className="text-foreground flex items-center justify-between gap-3 text-[15px] font-semibold">
                {link.title}
                <ArrowUpRight
                  className="text-muted-foreground group-hover:text-foreground h-4 w-4 shrink-0"
                  aria-hidden
                />
              </span>
              <span className="text-muted-foreground mt-2 text-[13px] leading-relaxed">
                {link.description}
              </span>
            </Link>
          </StaggerItem>
        ))}
      </Stagger>
    </ToolSection>
  )
}
