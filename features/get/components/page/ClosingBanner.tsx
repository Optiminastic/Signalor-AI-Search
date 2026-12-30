import { SignalorMark } from '@/components/SignalorMark'
import { AdLink } from '@/features/site/components/analytics/ad-link'
import { HOME_WHITE_BUTTON } from '@/features/site/components/home/home-styles'
import { cn } from '@/lib/utils'

import { GET_SIGN_UP_HREF } from '../../constants'

/** The last call to action, in the brand red with the mark's rings behind it. */
export function ClosingBanner(): JSX.Element {
  return (
    <section aria-labelledby="get-closing-heading" className="p-3 sm:p-4">
      <div className="bg-primary-strong relative isolate overflow-hidden rounded-2xl px-6 py-24 text-center sm:py-28">
        <SignalorMark className="absolute top-1/2 left-1/2 -z-10 size-[900px] max-w-none -translate-x-1/2 -translate-y-1/2 text-white/12" />
        <h2
          id="get-closing-heading"
          className="mx-auto max-w-3xl text-4xl leading-[1.05] font-medium tracking-tight text-balance text-white sm:text-6xl"
        >
          Be the brand AI recommends
        </h2>
        <p className="mx-auto mt-5 max-w-md text-[17px] leading-relaxed text-balance text-white/90">
          Add your website and see what six AI engines say about you.
        </p>
        <AdLink
          href={GET_SIGN_UP_HREF}
          className={cn(HOME_WHITE_BUTTON, 'mt-8 h-11 px-5 text-[15px]')}
        >
          Get Signalor.ai
        </AdLink>
      </div>
    </section>
  )
}
