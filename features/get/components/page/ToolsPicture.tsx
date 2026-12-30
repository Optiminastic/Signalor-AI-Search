import {
  AgentWorkbench,
  type WorkbenchSource,
  type WorkbenchStep,
  type WorkbenchTool,
} from '@/components/affect-ui/agent-workbench'
import { ExampleTag } from '@/features/site/components/home/bento/ExampleTag'

const STEPS: readonly WorkbenchStep[] = [
  { text: 'Reading your request', target: 'request' },
  { text: 'Reading the pages AI cites', target: 'sources' },
  { text: 'Finding the page to fix', target: 'Search Console' },
  { text: 'Drafting the missing answer', target: 'WordPress' },
  { text: 'Writing to the roundup author', target: 'Gmail' },
]

const SOURCES: readonly WorkbenchSource[] = [
  { name: 'Best CRMs, compared', meta: 'Not named', logo: '/logos/chatgpt.svg' },
  { name: 'CRM price guide', meta: 'Not named', logo: '/logos/perplexity.svg' },
  { name: 'Your pricing page', meta: 'Never cited', logo: '/logos/gemini.svg' },
]

const TOOLS: readonly WorkbenchTool[] = [
  {
    name: 'WordPress',
    logo: '/logos/wordpress.svg',
    access: 'Drafts and pages',
    before: 'Updated the About page yesterday',
    after: 'Pricing answer drafted',
  },
  {
    name: 'Search Console',
    logo: '/logos/search-console.svg',
    access: 'Clicks and queries',
    before: 'Last 28 days imported',
    after: 'Pricing page picked',
  },
  {
    name: 'Gmail',
    logo: '/logos/gmail.svg',
    access: 'Drafts only',
    before: 'No drafts waiting',
    after: 'Email to the author drafted',
  },
]

/** One request going through the Agent into the tools the visitor already has. */
export function ToolsPicture(): JSX.Element {
  return (
    <AgentWorkbench
      person="Maya"
      request="ChatGPT recommends Acme CRM instead of us. Find out why and fix it."
      agent="Signalor.ai Agent"
      agentRole="Works in your tools"
      steps={STEPS}
      outcome="2 drafts are waiting for your yes"
      sourcesTitle="Pages AI answers from"
      sources={SOURCES}
      tools={TOOLS}
      aside={<ExampleTag />}
    />
  )
}
