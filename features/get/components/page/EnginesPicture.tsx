import {
  AgentConsensus,
  type ConsensusOption,
  type ConsensusVoter,
} from '@/components/affect-ui/agent-consensus'
import { ExampleTag } from '@/features/site/components/home/bento/ExampleTag'
import { ENGINES } from '@/features/site/components/home/engines'

const YOU = 'Northwind'
const RIVAL = 'Acme CRM'

const BRANDS: readonly ConsensusOption[] = [
  { name: RIVAL },
  { name: YOU, ours: true },
  { name: 'Pipeline Co' },
]

/** The engines that name someone else; every other one names the visitor's brand. */
const OTHER_PICKS: Readonly<Record<string, string>> = {
  Gemini: RIVAL,
  Copilot: 'Pipeline Co',
}

const VOTERS: readonly ConsensusVoter[] = ENGINES.map(({ name, logo }) => ({
  name,
  logo,
  pick: OTHER_PICKS[name] ?? YOU,
}))

/** The same buyer question put to every engine, and the brand each one names first. */
export function EnginesPicture(): JSX.Element {
  return (
    <AgentConsensus
      title="Named first"
      question="Best CRM for a startup?"
      voters={VOTERS}
      options={BRANDS}
      aside={<ExampleTag />}
    />
  )
}
