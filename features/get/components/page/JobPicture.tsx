import { AgentTrail, type TrailStep } from '@/components/affect-ui/agent-trail'
import { ExampleTag } from '@/features/site/components/home/bento/ExampleTag'

const STEPS: readonly TrailStep[] = [
  { title: 'Ask six AI engines', logo: '/logos/chatgpt.svg', time: '12s', verb: 'Asking' },
  {
    title: 'Read the pages they cite',
    logo: '/logos/perplexity.svg',
    time: '34s',
    verb: 'Reading',
    details: ['A roundup of five CRMs leaves you out', 'Your pricing page has no plain answer'],
  },
  { title: 'Draft the missing answer', logo: '/logos/wordpress.svg', time: '21s', verb: 'Writing' },
  { title: 'Draft an email to the author', logo: '/logos/gmail.svg', time: '9s', verb: 'Writing' },
  { title: 'Publish and send', logo: '/logos/wordpress.svg' },
]

/** One job from question to draft, stopping where a person has to decide. */
export function JobPicture(): JSX.Element {
  return (
    <AgentTrail
      task="Get us into the “best CRM” answer"
      steps={STEPS}
      gateLabel="Needs your yes"
      aside={<ExampleTag />}
    />
  )
}
