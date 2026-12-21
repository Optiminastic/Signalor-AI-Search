import { GET_ENGINES } from '../constants'

export function GetEngineStrip(): JSX.Element {
  return (
    <section
      aria-label="AI engines signalor.ai tracks"
      className="border-border bg-background shrink-0 border-y"
    >
      <ul className="flex items-center gap-10 overflow-x-auto px-5 py-6 sm:px-8 md:justify-between md:gap-6">
        {GET_ENGINES.map(engine => (
          <li
            key={engine}
            className="text-muted-foreground/60 shrink-0 text-[17px] font-medium tracking-tight"
          >
            {engine}
          </li>
        ))}
      </ul>
    </section>
  )
}
