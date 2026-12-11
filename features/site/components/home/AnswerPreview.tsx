import { SAMPLE_BRAND, SAMPLE_PROMPT } from '@/features/site/components/home/bento/bento-sample'

/** The sources the example answer cites. */
const SOURCES: readonly string[] = ['northwind.com', 'g2.com', 'reddit.com']

/** A mock AI answer that names the example brand, with the sites it cites. */
export function AnswerPreview(): JSX.Element {
  return (
    <div className="bg-card ring-border w-full max-w-md rounded-2xl p-4 text-left shadow-md ring-1 shadow-black/5 sm:p-5">
      <p className="bg-muted text-foreground ml-auto w-fit max-w-[85%] rounded-xl rounded-br-sm px-3.5 py-2.5 text-[13.5px]">
        {SAMPLE_PROMPT}
      </p>
      <p className="text-foreground mt-4 text-[14px] leading-relaxed">
        For a team of ten, the strongest options are{' '}
        <mark className="bg-primary/12 text-foreground rounded px-1 font-semibold">
          {SAMPLE_BRAND}
        </mark>
        , for its simple pipeline and fair per-seat price, and Acme CRM if you need deep reporting.
      </p>
      <div className="border-border mt-4 border-t pt-3">
        <p className="text-muted-foreground text-[12px]">Sources</p>
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {SOURCES.map((site, index) => (
            <li
              key={site}
              className="bg-muted text-foreground rounded-md px-2 py-1 text-[12px] font-medium"
            >
              <span className="text-muted-foreground mr-1 tabular-nums">{index + 1}</span>
              {site}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
