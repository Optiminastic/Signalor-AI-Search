import { FAQ } from '@/features/site/components/campaign/content'
import type { FaqEntry } from '@/features/site/components/home/FaqSection'

/** The shared answers that matter to someone about to buy, in the order they ask. */
const SHOWN_QUESTIONS: readonly string[] = [
  'What is Signalor.ai?',
  'Which AI engines does Signalor.ai track?',
  'How can I improve my website’s visibility in AI search?',
  'How can I compare my brand’s AI visibility with competitors?',
  'Does Signalor.ai work with Shopify and WordPress?',
]

/** The brand's name on its own; web addresses such as get.signalor.ai/page stay as they are. */
const BRAND_NAME = /(?<![\w./@-])signalor\.ai(?![\w/])/g

/** The shared answers still write the name in lower case in places. */
const FAQ_WITH_BRAND: readonly FaqEntry[] = FAQ.map(({ question, answer }) => ({
  question: question.replace(BRAND_NAME, 'Signalor.ai'),
  answer: answer.replace(BRAND_NAME, 'Signalor.ai'),
}))

/** This page sells the account, so its answer starts there and not with the free analyzer. */
const GET_STARTED: FaqEntry = {
  question: 'How do I get started with Signalor.ai?',
  answer:
    'Create your account, pick a plan and add your website. Signalor.ai asks the AI engines about your market and shows your first score in about a minute, with nothing to install.',
}

export const GET_FAQ: readonly FaqEntry[] = [
  ...SHOWN_QUESTIONS.flatMap(
    question => FAQ_WITH_BRAND.find(entry => entry.question === question) ?? [],
  ),
  GET_STARTED,
]
