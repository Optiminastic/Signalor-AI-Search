import { TickBar } from '@/features/catalyst/components/brands/BrandBits'

/** The shared tick bar, stretched from one edge to the other. */
const WIDE = '[&_.cat-tick]:w-auto [&_.cat-tick]:flex-1 [&>div>div]:flex-1 [&>div>div]:gap-[3px]'

interface PhoneTicksProps {
  value: number
  color: string
  ticks: number
  /** The taller bar of the key numbers. */
  tall?: boolean
}

/** A tick bar as wide as its card. The number is always written beside it. */
export function PhoneTicks({ value, color, ticks, tall }: PhoneTicksProps): JSX.Element {
  return (
    <div aria-hidden className={`${WIDE} ${tall ? '[&_.cat-tick]:h-5' : ''}`}>
      <TickBar value={value} ticks={ticks} showValue={false} color={color} />
    </div>
  )
}
