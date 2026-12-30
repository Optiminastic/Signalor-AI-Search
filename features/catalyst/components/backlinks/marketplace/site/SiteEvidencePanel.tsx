import type { SiteEvidence } from '@/lib/api/marketplace'

const HEAD = 'py-2 pr-4 text-left text-[12px] font-medium text-[var(--cat-ink-3)]'
const CELL = 'py-2.5 pr-4 align-top text-[13px] text-[var(--cat-ink)]'

type EvidencePrompt = SiteEvidence['prompts'][number]

const count = (n: number, one: string, many: string): string => `${n} ${n === 1 ? one : many}`

/** Where the brand stands in the answers that used this site. */
function standing(evidence: SiteEvidence): string {
  if (evidence.named_you === 0) return 'without naming you'
  if (evidence.named_you === evidence.answers) return 'and named you each time'
  return `and named you in ${evidence.named_you}`
}

function whoWasNamed(row: EvidencePrompt): string {
  const you = row.named_you > 0 ? ['You'] : []
  return [...you, ...row.rivals].join(', ') || 'No one you track'
}

function PromptRows({ prompts }: { prompts: EvidencePrompt[] }): JSX.Element {
  return (
    <table className="mt-2 w-full border-collapse">
      <thead>
        <tr>
          <th className={HEAD}>Your prompt</th>
          <th className={`${HEAD} hidden @xl:table-cell`}>Named in those answers</th>
          <th className={`${HEAD} !pr-0 text-right`}>Answers</th>
        </tr>
      </thead>
      <tbody>
        {prompts.map(row => (
          <tr key={row.id} className="border-t border-[var(--cat-border)]">
            <td className={CELL}>
              {row.prompt}
              <span className="block text-[12px] text-[var(--cat-ink-3)] @xl:hidden">
                Named: {whoWasNamed(row)}
              </span>
            </td>
            <td className={`${CELL} hidden @xl:table-cell`}>{whoWasNamed(row)}</td>
            <td className={`${CELL} !pr-0 text-right font-semibold tabular-nums`}>{row.answers}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function Pages({ urls }: { urls: string[] }): JSX.Element | null {
  if (urls.length === 0) return null
  return (
    <div className="border-t border-[var(--cat-border)] pt-2.5 text-[13px] text-[var(--cat-ink-2)]">
      {urls.length === 1 ? 'Page AI used' : 'Pages AI used most'}
      <ul className="mt-1 flex flex-col gap-1">
        {urls.map(url => (
          <li key={url}>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="text-primary-ink font-medium break-all hover:underline"
            >
              {url.replace(/^https?:\/\/(www\.)?/, '')}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** How AI used this site for the brand's own prompts; says so plainly when it never has. */
export function SiteEvidencePanel({ evidence }: { evidence: SiteEvidence }): JSX.Element {
  const more = evidence.prompts_total - evidence.prompts.length
  return (
    <section>
      <h3 className="text-[14.5px] font-semibold text-[var(--cat-ink)]">
        Why this site matters for you
      </h3>
      {evidence.answers === 0 ? (
        <p className="mt-1.5 text-[13px] text-[var(--cat-ink-2)]">
          AI hasn&apos;t used this site to answer your prompts so far. Choose it for its traffic and
          authority, not for AI answers.
        </p>
      ) : (
        <>
          <p className="mt-1.5 text-[13px] text-[var(--cat-ink-2)]">
            AI used this site in <b>{count(evidence.answers, 'answer', 'answers')}</b> to{' '}
            <b>{evidence.prompts_total} of your prompts</b>, {standing(evidence)}.
          </p>
          <PromptRows prompts={evidence.prompts} />
          {more > 0 && (
            <p className="pb-2.5 text-[12.5px] text-[var(--cat-ink-3)]">
              And {count(more, 'more prompt', 'more prompts')}.
            </p>
          )}
          <Pages urls={evidence.pages} />
        </>
      )}
    </section>
  )
}
