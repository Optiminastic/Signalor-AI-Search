const LABEL = 'mb-1 block text-[12px] font-medium text-[var(--cat-ink-2)]'
const FIELD =
  'h-[36px] w-full rounded-lg border border-[var(--cat-card-border)] bg-[var(--cat-content)] px-3 text-[13px] text-[var(--cat-ink)] outline-none transition-colors focus:border-[var(--cat-ink-3)] focus:bg-[var(--cat-card)]'

export interface OrderFieldsProps {
  values: { targetUrl: string; anchorText: string; notes: string }
  onChange: {
    setTargetUrl: (v: string) => void
    setAnchorText: (v: string) => void
    setNotes: (v: string) => void
  }
  /** One field per line, for a narrow column. */
  stacked?: boolean
}

/** Page to link to and link text side by side, notes underneath. */
export function OrderFields({ values, onChange, stacked }: OrderFieldsProps): JSX.Element {
  return (
    <div className={`grid grid-cols-1 gap-3 ${stacked ? '' : 'sm:grid-cols-2'}`}>
      <label>
        <span className={LABEL}>Page to link to</span>
        <input
          className={FIELD}
          value={values.targetUrl}
          onChange={e => onChange.setTargetUrl(e.target.value)}
          placeholder="https://yoursite.com/page"
          inputMode="url"
        />
      </label>
      <label>
        <span className={LABEL}>Link text (anchor)</span>
        <input
          className={FIELD}
          value={values.anchorText}
          onChange={e => onChange.setAnchorText(e.target.value)}
          maxLength={300}
          placeholder="e.g. custom phone cases"
        />
      </label>
      <label className={stacked ? '' : 'sm:col-span-2'}>
        <span className={LABEL}>Notes for the writer (optional)</span>
        <textarea
          className={`${FIELD} h-[64px] resize-none py-2`}
          value={values.notes}
          onChange={e => onChange.setNotes(e.target.value)}
          maxLength={2000}
          placeholder="Topic ideas, things to mention or avoid"
        />
      </label>
    </div>
  )
}
