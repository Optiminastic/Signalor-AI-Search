'use client'

import type { ReactNode } from 'react'

import { EngineLogo } from '@/features/catalyst/components/EngineLogo'
import { SiteFavicon } from '@/features/catalyst/components/SiteFavicon'
import type { EngineStanding, RivalAction, SourceAction } from '@/features/catalyst/prompt-actions'
import { ExternalLink } from '@/lib/icons'

const LINK_BUTTON =
  'inline-flex h-[34px] shrink-0 items-center gap-1.5 rounded-lg border border-[var(--cat-card-border)] px-3 text-[13px] font-medium text-[var(--cat-ink)] transition-colors hover:bg-[var(--cat-hover)]'

interface ActionCardProps {
  icon: ReactNode
  title: string
  why: string
  action?: ReactNode
}

/** One thing to do: what, the evidence for it, and the button that starts it. */
export function ActionCard({ icon, title, why, action }: ActionCardProps): JSX.Element {
  return (
    <li className="flex flex-wrap items-center gap-4 border-t border-[var(--cat-border)] px-5 py-4 first:border-t-0">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[var(--cat-hover)]">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[14px] font-semibold text-[var(--cat-ink)]">{title}</p>
        <p className="mt-0.5 text-[12.5px] text-[var(--cat-ink-3)]">{why}</p>
      </div>
      {action}
    </li>
  )
}

export function OpenLink({ href, children }: { href: string; children: string }): JSX.Element {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer nofollow" className={LINK_BUTTON}>
      {children}
      <ExternalLink size={13} className="text-[var(--cat-ink-3)]" />
    </a>
  )
}

function times(n: number, total: number): string {
  return `${n} of ${total} ${total === 1 ? 'response' : 'responses'}`
}

export function SourceCard({
  source,
  total,
}: {
  source: SourceAction
  total: number
}): JSX.Element {
  return (
    <ActionCard
      icon={<SiteFavicon domain={source.domain} size={18} title={source.domain} />}
      title={`Get featured on ${source.domain}`}
      why={`AI used it as a source in ${times(source.answers, total)}. Being listed or reviewed there puts you in front of the engines.`}
      action={<OpenLink href={source.url}>See the page AI cited</OpenLink>}
    />
  )
}

export function RivalCard({ rival, total }: { rival: RivalAction; total: number }): JSX.Element {
  const href = rival.citedUrl || `https://${rival.domain}`
  return (
    <ActionCard
      icon={<SiteFavicon domain={rival.domain} size={18} title={rival.domain} />}
      title={`Cover what ${rival.name} covers`}
      why={`${rival.name} is named in ${times(rival.answersWithoutYou, total)} that leave you out. Compare their page with yours and fill the gaps.`}
      action={
        <OpenLink href={href}>
          {rival.citedUrl ? 'See their cited page' : 'See their site'}
        </OpenLink>
      }
    />
  )
}

export function RankCard({ engine }: { engine: EngineStanding }): JSX.Element {
  return (
    <ActionCard
      icon={<EngineLogo name={engine.engineLabel} size={18} />}
      title={`Move up from #${engine.rank} in ${engine.engineLabel}`}
      why={`${engine.engineLabel} names you, but not first. A clear, direct answer on your site (below) is the strongest way up.`}
    />
  )
}
