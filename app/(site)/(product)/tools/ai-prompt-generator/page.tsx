import { MarketingShell } from '@/features/landing/components/MarketingShell'
import { AiPromptGeneratorInline } from '@/features/site/components/tools/ai-prompt-generator-inline'
import { AiPromptGuide } from '@/features/site/components/tools/ai-prompt-guide'
import { ToolPage } from '@/features/site/components/tools/tool-page'
import { AI_PROMPT_GENERATOR_FAQ } from '@/features/site/lib/tool-faqs'

export default function AiPromptGeneratorPage(): React.JSX.Element {
  return (
    <MarketingShell backdrop>
      <ToolPage
        faq={AI_PROMPT_GENERATOR_FAQ}
        theme="blue"
        eyebrow="Free tool · No account needed"
        title="Free AI prompt"
        titleAccent="generator"
        description="Turn your brand and category into the questions buyers are likely to ask AI, ready to track."
        secondaryDescription="Enter your brand, product category and customer. The generator writes a balanced set of prompts across four types: discovery questions that leave your brand out, comparisons with a competitor, problem-led questions and questions about your brand. Add a competitor or a location to make them more specific."
        form={<AiPromptGeneratorInline />}
        features={[
          {
            title: 'Four prompt types',
            description:
              'Discovery, comparison, problem and brand, so you see where you are missing.',
          },
          {
            title: 'Written like buyers ask',
            description: 'Full questions, not keywords, because that is how people talk to AI.',
          },
          {
            title: 'Private and instant',
            description: 'Built in your browser. Nothing you type is sent or stored.',
          },
        ]}
        extra={<AiPromptGuide />}
      />
    </MarketingShell>
  )
}
