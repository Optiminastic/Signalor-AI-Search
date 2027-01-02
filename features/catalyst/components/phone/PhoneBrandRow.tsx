import { BrandLogo } from '@/components/onboarding/brand-logo'
import { Check } from '@/lib/icons'

interface PhoneBrandRowProps {
  name: string
  url: string
  /** The brand that is open now. */
  current: boolean
  onChoose: () => void
}

/** One brand in the phone's brand switcher. */
export function PhoneBrandRow({ name, url, current, onChoose }: PhoneBrandRowProps): JSX.Element {
  return (
    <li className="border-b border-[var(--cat-border)] last:border-0">
      <button
        type="button"
        onClick={onChoose}
        aria-current={current || undefined}
        className="flex min-h-[64px] w-full items-center gap-3 py-2.5 text-left"
      >
        <BrandLogo site={url} name={name} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[16px] font-semibold text-[var(--cat-ink)]">
            {name}
          </span>
          <span className="block truncate text-[13.5px] text-[var(--cat-ink-3)]">
            {url.replace(/^https?:\/\//, '').replace(/\/$/, '')}
          </span>
        </span>
        {current && <Check size={18} className="text-primary-ink shrink-0" aria-hidden />}
      </button>
    </li>
  )
}
