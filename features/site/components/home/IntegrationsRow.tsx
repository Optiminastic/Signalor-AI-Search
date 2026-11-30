import Image from 'next/image'
import Link from 'next/link'

import { HOME_CONTAINER, HOME_OUTLINE_BUTTON } from '@/features/site/components/home/home-styles'
import { SectionHeading } from '@/features/site/components/home/SectionHeading'
import { ArrowRight } from '@/features/site/components/icons'
import { cn } from '@/lib/utils'

interface Integration {
  name: string
  logo: string
  job: string
  invertInDark?: boolean
}

const INTEGRATIONS: readonly Integration[] = [
  { name: 'Shopify', logo: '/logos/shopify.svg', job: 'Score product pages, fix schema' },
  { name: 'WordPress', logo: '/logos/wordpress.svg', job: 'One-click schema fixes' },
  {
    name: 'Google Analytics',
    logo: '/logos/google-analytics.svg',
    job: 'Traffic next to your score',
  },
  { name: 'Search Console', logo: '/logos/search-console.svg', job: 'Indexing and clicks' },
  { name: 'Next.js', logo: '/logos/nextjs.svg', job: 'Fix PRs on your repo', invertInDark: true },
  { name: 'Slack', logo: '/logos/slack.svg', job: 'Alerts where your team works' },
]

/** The tools Signalor connects to, as a hairline grid of logo, name and what it adds. */
export function IntegrationsRow(): JSX.Element {
  return (
    <section
      aria-labelledby="home-integrations-heading"
      className={`${HOME_CONTAINER} py-16 sm:py-20`}
    >
      <SectionHeading
        id="home-integrations-heading"
        title="Works with the stack you already run"
        action={
          <Link href="/integration" className={HOME_OUTLINE_BUTTON}>
            All integrations
            <ArrowRight className="size-4" />
          </Link>
        }
      />
      <ul className="border-border mt-12 grid grid-cols-2 border-t border-l sm:grid-cols-3">
        {INTEGRATIONS.map(item => (
          <li
            key={item.name}
            className="border-border flex flex-col gap-3 border-r border-b p-5 sm:p-6"
          >
            <Image
              src={item.logo}
              alt=""
              width={28}
              height={28}
              className={cn('size-7', item.invertInDark && 'dark:invert')}
            />
            <div>
              <p className="text-foreground text-[14.5px] font-semibold">{item.name}</p>
              <p className="text-muted-foreground mt-0.5 text-[13px]">{item.job}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
