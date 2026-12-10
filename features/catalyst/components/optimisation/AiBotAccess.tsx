'use client'

import { TransitionLink } from '@/components/TransitionLink'
import { DataState } from '@/features/catalyst/components/DataState'
import { useBrandPath } from '@/hooks/useBrandPath'
import { useCrawlerAccess, type EngineGroup } from '@/hooks/useCrawlerAccess'
import { CheckCircle2, XCircle } from '@/lib/icons'

/** robots.txt policy only: blocked if any of the engine's agents is disallowed. */
function blockedAgents(group: EngineGroup): string[] {
  return group.agents.filter(a => a.allowed === false).map(a => a.bot)
}

function EngineRow({ group }: { group: EngineGroup }): JSX.Element {
  const blocked = blockedAgents(group)
  const ok = blocked.length === 0
  return (
    <li className="flex items-start gap-2 py-1.5">
      {ok ? (
        <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-[#2f9e5b]" aria-hidden />
      ) : (
        <XCircle size={14} className="mt-0.5 shrink-0 text-[#c53f34]" aria-hidden />
      )}
      <div className="min-w-0">
        <p className="text-[12px] font-medium text-[var(--cat-ink)]">
          {group.engine}{' '}
          <span className={ok ? 'text-[#2f9e5b]' : 'text-[#c53f34]'}>
            {ok ? 'Allowed' : 'Blocked'}
          </span>
        </p>
        {!ok && (
          <p className="text-[11px] text-[var(--cat-ink-3)]">
            robots.txt blocks {blocked.join(', ')}
          </p>
        )}
      </div>
    </li>
  )
}

function Summary({ blocked, robotsFound }: { blocked: number; robotsFound: boolean }): JSX.Element {
  if (blocked > 0) {
    return (
      <p className="text-[12px] text-[#c53f34]">
        {blocked} AI {blocked === 1 ? 'engine is' : 'engines are'} blocked: they can’t read this
        site, so they can’t quote it. Remove their Disallow rules in robots.txt.
      </p>
    )
  }
  return (
    <p className="text-[12px] text-[var(--cat-ink-2)]">
      {robotsFound
        ? 'robots.txt lets every AI engine read this site.'
        : 'No robots.txt found, so every AI engine may read this site.'}
    </p>
  )
}

/** Which AI engines robots.txt lets in, read live from the brand's site. */
export function AiBotAccess({ slug }: { slug: string }): JSX.Element {
  const { data, isLoading, isError } = useCrawlerAccess(slug)
  const brandPath = useBrandPath()
  return (
    <section className="flex flex-col gap-2 border-b border-[var(--cat-border-soft)] px-3 py-3">
      <h3 className="text-[12px] font-semibold text-[var(--cat-ink)]">AI bot access</h3>
      <DataState
        isLoading={isLoading}
        isError={isError}
        isEmpty={!data?.groups.length}
        emptyTitle="Couldn't read the site's bot rules"
        emptyHint="Try again in a moment."
      >
        {data && (
          <>
            <Summary
              blocked={data.groups.filter(g => blockedAgents(g).length).length}
              robotsFound={data.raw.robots_found}
            />
            <ul className="divide-y divide-[var(--cat-border-soft)]">
              {data.groups.map(g => (
                <EngineRow key={g.engine} group={g} />
              ))}
            </ul>
            <TransitionLink
              href={brandPath('crawlers')}
              className="text-[11px] font-medium text-[var(--cat-ink-2)] underline"
            >
              See which bots actually visit
            </TransitionLink>
          </>
        )}
      </DataState>
    </section>
  )
}
