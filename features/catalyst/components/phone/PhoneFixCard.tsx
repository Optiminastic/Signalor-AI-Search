import { ERROR_TONES, pagesWord } from '@/features/catalyst/components/phone/phone-error-tones'
import { PhoneFixLinks } from '@/features/catalyst/components/phone/PhoneFixLinks'
import { PhoneTag } from '@/features/catalyst/components/phone/PhoneTag'
import type { Fix } from '@/lib/api/fixes'
import { Lock } from '@/lib/icons'
import { routes } from '@/lib/routes'

const TAG_TONES = { critical: 'weak', warning: 'okay', notice: 'plain' } as const

/** What signalor.ai does about it, before anything the reader has to do alone. */
function SignalorFix({ fix }: { fix: Fix }): JSX.Element | null {
  if (!fix.signalor) return null
  return (
    <div className="bg-primary/[0.07] mt-4 rounded-[16px] px-4 py-3.5">
      <h3 className="text-primary-ink text-[15px] font-semibold">With signalor.ai</h3>
      <p className="mt-0.5 text-[15px] leading-snug">{fix.signalor}</p>
      {fix.locked && (
        <a
          href={routes.pricing}
          className="border-primary/25 text-primary-ink mt-3 flex h-11 items-center justify-center gap-2 rounded-2xl border bg-[var(--cat-card)] text-[15px] font-semibold"
        >
          <Lock size={16} aria-hidden />
          Unlock this fix
        </a>
      )}
    </div>
  )
}

function Steps({ fix }: { fix: Fix }): JSX.Element | null {
  if (fix.steps.length === 0) return null
  return (
    <>
      <h3 className="mt-4 text-[15px] font-semibold">Or do it yourself</h3>
      <ol className="mt-2 flex flex-col gap-2.5">
        {fix.steps.map((step, i) => (
          <li key={step} className="flex gap-3 text-[15.5px] leading-snug">
            <span
              aria-hidden
              className="bg-primary/10 text-primary-ink grid size-6 shrink-0 place-items-center rounded-full text-[13px] font-semibold"
            >
              {i + 1}
            </span>
            <span className="min-w-0 flex-1 pt-0.5 [overflow-wrap:anywhere]">{step}</span>
          </li>
        ))}
      </ol>
    </>
  )
}

/** One problem: how bad, what and why, where it was found, and how to fix it. */
export function PhoneFixCard({ fix }: { fix: Fix }): JSX.Element {
  return (
    <article className="mx-3.5 mb-3 rounded-[22px] border border-[var(--cat-card-border)] bg-[var(--cat-card)] px-[18px] py-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <PhoneTag tone={TAG_TONES[fix.severity]}>{ERROR_TONES[fix.severity].one}</PhoneTag>
        {fix.pages_total > 0 && (
          <p className="text-[14px] text-[var(--cat-ink-3)]">{pagesWord(fix.pages_total)}</p>
        )}
      </div>
      <h2 className="text-[17px] leading-snug font-semibold break-words">{fix.title}</h2>
      {fix.why && (
        <p className="mt-1 text-[15px] leading-snug text-[var(--cat-ink-2)]">{fix.why}</p>
      )}
      <PhoneFixLinks fix={fix} />
      <SignalorFix fix={fix} />
      <Steps fix={fix} />
    </article>
  )
}
