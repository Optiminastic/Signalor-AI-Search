import { PhoneSendLink } from '@/features/catalyst/components/phone/PhoneSendLink'
import { Monitor } from '@/lib/icons'

/** For a page made for a bigger screen: says so, and sends its link to a desktop. */
export function PhoneOnDesktop({ href }: { href: string }): JSX.Element {
  return (
    <div className="pt-2 text-center">
      <span className="mx-auto grid size-[74px] place-items-center rounded-3xl bg-[#fbe0db]">
        <Monitor size={34} strokeWidth={1.7} className="text-[#c13b2f]" aria-hidden />
      </span>
      <p className="mt-4 text-[22px] font-semibold tracking-tight">Open this on desktop</p>
      <p className="mx-auto mt-2 max-w-[300px] text-[15.5px] leading-relaxed opacity-70">
        This page needs a bigger screen. Send yourself the link and sign in there.
      </p>
      <div className="mt-6">
        <PhoneSendLink href={href} />
      </div>
    </div>
  )
}
