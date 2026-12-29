import Image from 'next/image'

import type { SiteStack } from './use-site-stack'

const LOGOS: Record<string, string> = {
  Shopify: '/logos/shopify.svg',
  WordPress: '/logos/wordpress.svg',
  Webflow: '/logos/webflow.svg',
  Framer: '/logos/framer.svg',
  'Next.js': '/logos/nextjs.svg',
}
const LOGO_PX = 16

function Built({ stack }: { stack: string }): JSX.Element {
  const logo = LOGOS[stack]
  return (
    <>
      {logo && (
        <Image
          src={logo}
          alt=""
          width={LOGO_PX}
          height={LOGO_PX}
          className="size-4 object-contain"
        />
      )}
      <span>
        Built with <span className="text-foreground font-medium">{stack}</span>
      </span>
    </>
  )
}

function SiteFound(): JSX.Element {
  return (
    <span className="flex shrink-0 items-center gap-1.5 text-[#17784c]">
      <span
        aria-hidden
        className="mx-1 size-1.5 rounded-full bg-[#1f9d63] ring-[3px] ring-[#1f9d63]/20"
      />
      Site found
    </span>
  )
}

/**
 * The line under the website box: what the site is built with, and that it answered. With
 * no platform to name, "Site found" takes its place. For information only: it never blocks the
 * step, and it isn't there when the site didn't answer us.
 */
export function SiteStackLabel({ stack, found, checking }: SiteStack): JSX.Element {
  return (
    <div aria-live="polite">
      {(checking || found) && (
        <div className="flex items-center justify-between gap-3 px-1 text-xs text-neutral-500">
          {checking && 'Looking at your site…'}
          {stack && (
            <span className="flex items-center gap-1.5">
              <Built stack={stack} />
            </span>
          )}
          {found && <SiteFound />}
        </div>
      )}
    </div>
  )
}
