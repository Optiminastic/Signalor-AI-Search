import { cn } from '@/lib/utils'

export const ENGINES = ['ChatGPT', 'Gemini', 'Perplexity', 'Claude'] as const

interface EngineTileProps {
  engine: (typeof ENGINES)[number]
  /** Size and corners. */
  className: string
  part?: string
}

/** One AI tool's logo on a white tile. */
export function EngineTile({ engine, className, part }: EngineTileProps): JSX.Element {
  return (
    <span
      data-part={part}
      className={cn(
        'grid place-items-center bg-white shadow-[0_0_0_1px_#e8dcd9,0_8px_20px_#7a2a2014]',
        className,
      )}
    >
      <img src={`/logos/${engine.toLowerCase()}.svg`} alt="" className="size-[54%]" />
    </span>
  )
}
