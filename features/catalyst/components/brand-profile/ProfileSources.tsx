import { ArrowUpRight } from '@/lib/icons'

/** The pages the profile was drafted from, as links. */
export function ProfileSources({ urls }: { urls: string[] }): JSX.Element | null {
  if (urls.length === 0) return null
  return (
    <section className="rounded-xl border border-[var(--cat-border)] bg-[var(--cat-card)] p-5">
      <h3 className="text-[14px] font-semibold text-[var(--cat-ink)]">Pages we read</h3>
      <p className="mt-0.5 text-[12px] text-[var(--cat-ink-3)]">
        The profile was drafted from these pages.
      </p>
      <ul className="mt-3 flex flex-wrap gap-1.5">
        {urls.map(url => (
          <li key={url}>
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex max-w-[320px] items-center gap-1 truncate rounded-md border border-[var(--cat-border)] px-2 py-1 text-[12px] text-[var(--cat-ink-2)] hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)]"
            >
              <span className="truncate">{url.replace(/^https?:\/\//, '')}</span>
              <ArrowUpRight className="h-3 w-3 shrink-0" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
