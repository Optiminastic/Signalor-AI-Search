import { CopyButton } from '@/features/catalyst/components/CopyButton'
import type { TrackerSettings } from '@/lib/api/signals'

/** Any non-Next.js site: one line in the page. Visits and orders come from the browser. */
export function ScriptSetup({ settings }: { settings: TrackerSettings }): JSX.Element {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-[12.5px] font-medium text-[var(--cat-ink)]">
        Add this line to every page of your site
      </p>
      <div className="flex items-center gap-2 rounded-lg border border-[var(--cat-card-border)] bg-[var(--cat-hover)]/40 p-2 pl-3">
        <code
          className="min-w-0 flex-1 truncate font-mono text-[12px] text-[var(--cat-ink)]"
          title={settings.script_tag}
        >
          {settings.script_tag}
        </code>
        <CopyButton text={settings.script_tag} label="Copy" />
      </div>
      <p className="text-[12px] text-[var(--cat-ink-3)]">
        No cookies and no personal data; Do Not Track is respected. Visits and orders are reported
        by visitors&apos; browsers, so ad blockers hide some of them.
      </p>
    </div>
  )
}
