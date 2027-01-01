import { VERDICT_WORDS, verdict, type Verdict } from '@/features/catalyst/phone-score'

type Tone = Verdict | 'plain'

const TONES: Record<Tone, string> = {
  good: 'bg-[#e6f4ea] text-[#15703a] dark:bg-[#12331f] dark:text-[#6fd695]',
  okay: 'bg-[#fdf0dc] text-[#9a4708] dark:bg-[#3a2810] dark:text-[#f3b562]',
  weak: 'bg-[#fde8e6] text-[#b91c1c] dark:bg-[#3d1815] dark:text-[#f79a90]',
  plain: 'bg-[var(--cat-hover)] text-[var(--cat-ink-2)]',
}

/** A short label in the colour of what it says. */
export function PhoneTag({ tone, children }: { tone: Tone; children: string }): JSX.Element {
  return (
    <span
      className={`shrink-0 rounded-lg px-2.5 py-1 text-[13px] leading-[18px] font-semibold whitespace-nowrap ${TONES[tone]}`}
    >
      {children}
    </span>
  )
}

/** "Good", "Okay" or "Needs work" for a score. */
export function PhoneVerdict({ score }: { score: number }): JSX.Element {
  const tone = verdict(score)
  return <PhoneTag tone={tone}>{VERDICT_WORDS[tone]}</PhoneTag>
}
