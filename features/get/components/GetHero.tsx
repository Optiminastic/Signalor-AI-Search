import {
  GET_FREE_TOOLS_HREF,
  GET_HEADLINE_LINES,
  GET_SIGN_UP_HREF,
  GET_SUBLINE,
} from '../constants'

import { GetButton } from './GetButton'
import { GetHeroVideo } from './GetHeroVideo'

/**
 * Split hero: copy on the left, the 16:9 video on the right. The video column is a
 * size container so the player takes the largest 16:9 box that fits the space left
 * under the nav, which keeps the whole page on one screen without cropping the video.
 */
export function GetHero(): JSX.Element {
  return (
    <section className="min-h-0 flex-1">
      <div className="grid h-full content-center gap-5 px-5 py-4 sm:px-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:content-normal md:gap-10 md:py-6">
        <div className="order-2 flex flex-col justify-center md:order-1">
          <h1 className="text-foreground text-[clamp(1.875rem,min(3.8vw+0.9rem,6.5svh),3.5rem)] leading-[1.05] font-semibold tracking-tight text-balance">
            {GET_HEADLINE_LINES.map(line => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </h1>
          <p className="text-muted-foreground mt-4 max-w-md text-[15px] leading-relaxed">
            {GET_SUBLINE}
          </p>
          <div className="mt-6 flex items-center gap-2">
            <GetButton href={GET_SIGN_UP_HREF} variant="dark">
              Get signalor.ai
            </GetButton>
            <GetButton href={GET_FREE_TOOLS_HREF} variant="soft">
              Try for free
            </GetButton>
          </div>
        </div>

        <div className="order-1 flex items-center justify-center md:[container-type:size] md:order-2 md:min-h-0">
          <div className="bg-muted ring-border relative aspect-video w-full overflow-hidden rounded-xl shadow-sm ring-1 shadow-black/5 md:w-[min(100cqw,calc(100cqh*16/9))]">
            <GetHeroVideo />
          </div>
        </div>
      </div>
    </section>
  )
}
