import Image from 'next/image'

import { GET_CLIENTS } from '../../constants'

const LOGO_SIZE = 32

/** Clients, one per ruled cell. */
export function ClientGrid(): JSX.Element {
  return (
    <section aria-labelledby="get-clients-heading" className="border-border border-b">
      <h2
        id="get-clients-heading"
        className="text-muted-foreground border-border border-b py-8 text-center text-[15px] font-medium"
      >
        Trusted by growing brands
      </h2>
      <ul className="bg-border grid grid-cols-2 gap-px lg:grid-cols-4">
        {GET_CLIENTS.map(client => (
          <li
            key={client.name}
            className="bg-background flex h-24 items-center justify-center gap-2.5 px-3"
          >
            <Image
              src={client.logo}
              alt=""
              width={LOGO_SIZE}
              height={LOGO_SIZE}
              className="size-8 rounded-md object-contain dark:bg-white dark:p-0.5"
            />
            <span className="text-foreground/80 text-[14px] font-medium tracking-tight sm:text-[15px]">
              {client.name}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
