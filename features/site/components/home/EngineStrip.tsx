import Image from 'next/image'

import { HOME_CONTAINER } from '@/features/site/components/home/home-styles'
import { cn } from '@/lib/utils'

interface Engine {
  name: string
  logo: string
  /** Black logos are flipped to white in dark mode. */
  invertInDark?: boolean
}

const ENGINES: readonly Engine[] = [
  { name: 'ChatGPT', logo: '/logos/chatgpt.svg', invertInDark: true },
  { name: 'Claude', logo: '/logos/claude.svg' },
  { name: 'Gemini', logo: '/logos/gemini.svg' },
  { name: 'Perplexity', logo: '/logos/perplexity.svg' },
  { name: 'Copilot', logo: '/logos/copilot.svg' },
  { name: 'Google AI', logo: '/logos/google.svg' },
  { name: 'Grok', logo: '/logos/grok.svg', invertInDark: true },
  { name: 'DeepSeek', logo: '/logos/deepseek.svg' },
]

/** One quiet row of the AI engines Signalor checks. */
export function EngineStrip(): JSX.Element {
  return (
    <section aria-label="AI engines Signalor tracks" className={`${HOME_CONTAINER} pt-16 pb-4`}>
      <p className="text-muted-foreground text-center text-[13px]">
        Tracking your brand across every major AI engine
      </p>
      <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-9 gap-y-4">
        {ENGINES.map(engine => (
          <li
            key={engine.name}
            className="text-foreground/75 flex items-center gap-2 text-[14px] font-medium"
          >
            <Image
              src={engine.logo}
              alt=""
              width={20}
              height={20}
              className={cn('size-5', engine.invertInDark && 'dark:invert')}
            />
            {engine.name}
          </li>
        ))}
      </ul>
    </section>
  )
}
