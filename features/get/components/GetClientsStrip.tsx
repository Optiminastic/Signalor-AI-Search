import Image from 'next/image'

import { GET_CLIENTS } from '../constants'

const LOGO_SIZE = 32

export function GetClientsStrip(): JSX.Element {
  return (
    <section
      aria-label="Clients that trust signalor.ai"
      className="border-border bg-background flex shrink-0 items-center gap-8 overflow-x-auto border-y px-5 py-5 sm:px-8"
    >
      <p className="text-muted-foreground shrink-0 text-[12px] font-medium tracking-[0.18em] uppercase">
        Trusted by
      </p>
      <ul className="flex flex-1 items-center gap-10 md:justify-between md:gap-6">
        {GET_CLIENTS.map(client => (
          <li key={client.name} className="flex shrink-0 items-center gap-2.5">
            <Image
              src={client.logo}
              alt=""
              width={LOGO_SIZE}
              height={LOGO_SIZE}
              className="size-8 rounded-md object-contain"
            />
            <span className="text-foreground/80 text-[15px] font-medium tracking-tight">
              {client.name}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
