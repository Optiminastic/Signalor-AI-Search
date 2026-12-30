import { AgentLanes, type Lane, type LaneHandoff } from '@/components/affect-ui/agent-lanes'
import { ExampleTag } from '@/features/site/components/home/bento/ExampleTag'

const DAYS: readonly string[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']

const LANES: readonly Lane[] = [
  {
    name: 'Tracker',
    role: 'Asks the engines',
    mark: '#.####.#.',
    tasks: [
      {
        name: 'Re-check 50 prompts',
        from: 2,
        to: 32,
        logos: ['/logos/chatgpt.svg', '/logos/gemini.svg'],
      },
      { name: 'Compare answers', from: 64, to: 86, logos: ['/logos/perplexity.svg'] },
    ],
  },
  {
    name: 'Writer',
    role: 'Drafts the fixes',
    mark: '##.#.#.##',
    tasks: [
      {
        name: 'Draft two fixes',
        from: 36,
        to: 60,
        logos: ['/logos/wordpress.svg', '/logos/gmail.svg'],
      },
    ],
  },
  {
    name: 'You',
    role: 'Decide',
    mark: '.#.###.#.',
    tasks: [{ name: '2 drafts ready', from: 64, to: 98, flag: 'Needs you' }],
  },
  {
    name: 'Reporter',
    role: 'Sums up the week',
    mark: '#.##.####',
    tasks: [{ name: 'Report', from: 86, to: 98, logos: ['/logos/search-console.svg'] }],
  },
]

const HANDOFFS: readonly LaneHandoff[] = [
  { from: [0, 32], to: [1, 36] },
  { from: [1, 60], to: [2, 64] },
]

/** The Agent's week, one row per job, with the visitor's own row only for decisions. */
export function WeekPicture(): JSX.Element {
  return (
    <AgentLanes
      title="This week"
      columns={DAYS}
      lanes={LANES}
      handoffs={HANDOFFS}
      aside={<ExampleTag />}
    />
  )
}
