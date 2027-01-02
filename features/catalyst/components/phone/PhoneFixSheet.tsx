'use client'

import { useFixSheet } from '@/hooks/useFixes'

/** The same fixes as an Excel file, to check or to send to whoever runs the site. */
export function PhoneFixSheet({ slug }: { slug: string | undefined }): JSX.Element {
  const { download, isPending, isError } = useFixSheet(slug)
  return (
    <section
      aria-labelledby="phone-fix-sheet"
      className="border-primary/30 mx-3.5 mb-3 rounded-[22px] border bg-[color-mix(in_oklab,var(--color-primary)_6%,var(--cat-card))] px-[18px] py-5"
    >
      <div className="flex items-start gap-3.5">
        <span
          aria-hidden
          className="border-primary/30 text-primary-ink grid h-[58px] w-[46px] shrink-0 place-items-center rounded-lg border bg-[var(--cat-card)] text-[12px] font-bold"
        >
          XLSX
        </span>
        <div className="min-w-0">
          <h2 id="phone-fix-sheet" className="text-[17px] font-semibold tracking-tight">
            Your fixes in Excel
          </h2>
          <p className="mt-0.5 text-[14.5px] leading-snug text-[var(--cat-ink-2)]">
            Every problem with a link to its page, so you can check it yourself.
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={download}
        disabled={isPending}
        className="mt-4 h-[52px] w-full rounded-2xl bg-[#c13b2f] text-[16px] font-semibold text-white active:bg-[#a83328] disabled:opacity-60"
      >
        {isPending ? 'Preparing the file' : 'Download the Excel file'}
      </button>
      <p role="status" className="text-primary-ink pt-2.5 text-center text-[14px] empty:hidden">
        {isError && 'The file could not be made. Please try again.'}
      </p>
    </section>
  )
}
