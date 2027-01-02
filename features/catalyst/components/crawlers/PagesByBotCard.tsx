import { Card } from '@/features/catalyst/components/Card'
import { CardHead } from '@/features/catalyst/components/CardHead'
import { PLAN_TD, PLAN_TH } from '@/features/catalyst/components/plan/plan-styles'
import type { CrawlerBot, CrawlerLogsData } from '@/hooks/useCrawlerLogs'

type CrawledPage = CrawlerLogsData['raw']['pages'][number]

const NUMBER = `${PLAN_TD} text-right tabular-nums`

function PageRow({ page, bots }: { page: CrawledPage; bots: CrawlerBot[] }): JSX.Element {
  return (
    <tr className="border-t border-[var(--cat-card-border)]">
      <th scope="row" className={`${PLAN_TD} max-w-[280px] truncate text-left font-medium`}>
        {page.path || '/'}
      </th>
      {bots.map(bot => {
        const hits = page.bots[bot.bot] ?? 0
        return (
          <td key={bot.bot} className={`${NUMBER} ${hits === 0 ? 'text-[var(--cat-ink-3)]' : ''}`}>
            {hits}
          </td>
        )
      })}
      <td className={`${NUMBER} font-semibold`}>{page.hits}</td>
    </tr>
  )
}

/** Which AI bot read which page in the last 30 days. */
export function PagesByBotCard({ data }: { data: CrawlerLogsData }): JSX.Element | null {
  const pages = data.raw.pages
  const bots = data.bots.filter(bot => pages.some(page => page.bots[bot.bot]))
  if (bots.length === 0) return null
  return (
    <Card>
      <CardHead title="Pages each AI bot visited" />
      <div className="overflow-x-auto rounded-lg border border-[var(--cat-card-border)]">
        <table className="w-full border-collapse">
          <caption className="sr-only">Visits by AI bot for the most crawled pages</caption>
          <thead>
            <tr>
              <th scope="col" className={PLAN_TH}>
                Page
              </th>
              {bots.map(bot => (
                <th key={bot.bot} scope="col" className={`${PLAN_TH} text-right`}>
                  {bot.label}
                </th>
              ))}
              <th scope="col" className={`${PLAN_TH} text-right`}>
                Total
              </th>
            </tr>
          </thead>
          <tbody>
            {pages.map(page => (
              <PageRow key={page.path} page={page} bots={bots} />
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}
