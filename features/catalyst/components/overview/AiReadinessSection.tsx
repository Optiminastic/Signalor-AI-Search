'use client'

import { BOT_ACCESS, botAccess, readinessColor } from '@/features/catalyst/ai-readiness'
import { BrandFavicon } from '@/features/catalyst/components/competitors/BrandFavicon'
import { InfoTip } from '@/features/catalyst/components/overview/InfoTip'
import { useSiteAuditGeo } from '@/hooks/useSiteAuditGeo'
import type { AiReadiness } from '@/lib/api/siteAuditGeo'

const HELP =
  'How ready your site is for AI crawlers and answer engines, 0 to 100: bot access, llms.txt, structured data, content and trust signals.'

/** Whose crawler each bot is, for its logo. */
const BOT_DOMAIN: Record<string, string> = {
  GPTBot: 'openai.com',
  'OAI-SearchBot': 'openai.com',
  'ChatGPT-User': 'openai.com',
  PerplexityBot: 'perplexity.ai',
  ClaudeBot: 'anthropic.com',
  'Claude-SearchBot': 'anthropic.com',
  'Claude-User': 'anthropic.com',
  Googlebot: 'google.com',
  'Google-Extended': 'google.com',
  Applebot: 'apple.com',
  Bingbot: 'bing.com',
}

function Score({ data }: { data: AiReadiness }): JSX.Element {
  return (
    <span className="inline-flex items-baseline gap-1">
      <span
        className="text-[18px] leading-none font-semibold tabular-nums"
        style={{ color: readinessColor(data.score ?? 0) }}
      >
        {data.score ?? '-'}
      </span>
      <span className="text-[11.5px] text-[var(--cat-ink-3)]">/ 100</span>
      {data.band && (
        <span className="ml-1 text-[11.5px] text-[var(--cat-ink-2)] capitalize">{data.band}</span>
      )}
    </span>
  )
}

/** Each AI crawler with its maker's logo; one that can't get the page says so. */
function Bots({ bots }: { bots: AiReadiness['bots'] }): JSX.Element {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {bots.map(b => {
        const kind = botAccess(b)
        const access = BOT_ACCESS[kind]
        return (
          <li
            key={b.bot}
            title={`${b.bot}: ${access.label}. ${access.hint}`}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--cat-hover)]/60 py-0.5 pr-2.5 pl-1 text-[11.5px] text-[var(--cat-ink)]"
          >
            <BrandFavicon
              domain={BOT_DOMAIN[b.bot]}
              name={b.bot}
              color="var(--cat-ink-3)"
              size={16}
            />
            {b.bot}
            {kind === 'ok' ? (
              <span className="sr-only">: {access.label}</span>
            ) : (
              <span style={{ color: access.color }}>· {access.label}</span>
            )}
          </li>
        )
      })}
    </ul>
  )
}

function llmsLine(llms: AiReadiness['llms_txt']): string {
  if (!llms.found) return 'llms.txt not found'
  const warnings = llms.validation_warnings?.length ?? 0
  const extra = warnings > 0 ? ` · ${warnings} warning${warnings === 1 ? '' : 's'}` : ''
  return `llms.txt found · ${llms.sections_count ?? 0} sections · ${llms.links_count ?? 0} links${extra}`
}

/** AI readiness inside the GEO pillars card: score, each AI crawler and llms.txt. */
export function AiReadinessSection({ slug }: { slug: string | undefined }): JSX.Element | null {
  const { data } = useSiteAuditGeo(slug)
  if (!data) return null // runs made before the Site Audit have no AI readiness
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <h3 className="inline-flex items-center gap-2 text-[13.5px] font-semibold text-[var(--cat-ink)]">
          AI readiness
          <InfoTip text={HELP} />
          <Score data={data} />
        </h3>
      </div>
      <Bots bots={data.bots} />
      <p className="text-[12px] text-[var(--cat-ink-3)]">{llmsLine(data.llms_txt)}</p>
    </div>
  )
}
