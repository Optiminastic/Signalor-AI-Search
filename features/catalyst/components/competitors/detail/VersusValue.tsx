import { BrandDot } from '@/features/catalyst/components/competitors/detail/BrandDot'

interface VersusValueProps {
  you: string
  rival: string
  /** The competitor's name, for screen readers. */
  name: string
}

/** Your number beside the competitor's. */
export function VersusValue({ you, rival, name }: VersusValueProps): JSX.Element {
  return (
    <p className="flex items-center gap-1 whitespace-nowrap text-[var(--cat-ink)] tabular-nums @2xl:gap-1.5">
      <BrandDot side="you" />
      <span className="sr-only">You</span>
      <b className="text-[18px] leading-none font-bold tracking-tight @2xl:text-[21px]">{you}</b>
      <span className="text-[12px] text-[var(--cat-ink-3)]">vs</span>
      <BrandDot side="rival" />
      <span className="sr-only">{name}</span>
      <b className="text-[15px] leading-none font-semibold text-[var(--cat-ink-2)] @2xl:text-[16px]">
        {rival}
      </b>
    </p>
  )
}
