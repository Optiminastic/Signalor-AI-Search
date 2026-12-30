import type { TrackerEngine } from './types'

export const GOOGLE_AI_MODE: TrackerEngine = {
  slug: 'google-ai-mode',
  name: 'Google AI Mode',
  status: 'soon',
  seo: {
    title: 'Google AI Mode Visibility: How to Appear in Google AI Mode',
    description:
      'How Google AI Mode picks the brands and pages in its answers, why brands go missing, and free checks you can run today on crawler access and schema.',
    keywords: [
      'Google AI Mode visibility tracker',
      'Google AI Mode tracking',
      'appear in Google AI Mode',
      'AI Mode SEO',
      'Google AI Mode brand mentions',
      'AI visibility tracker',
    ],
  },
  hero: {
    headline: 'Get your brand into',
    accent: 'Google AI Mode',
    sub: 'AI Mode turns a search into a conversation. Learn what decides which brands it names, and check the parts you control.',
    primary: { label: 'Check if Google can reach you', href: '/tools/ai-crawler-checker' },
    secondary: { label: 'Validate your schema', href: '/tools/schema-validator' },
  },
  notice: 'AI Mode tracking is coming to Signalor.ai. Start with what you can fix today.',
  example: {
    label: 'Preview: what AI Mode tracking will show',
    prompt: 'Which CRM should a 10-person sales team choose?',
    answer:
      'For a small sales team, consider ease of setup first. **Competitor A** suits… **Your brand** is a fit if you need…',
    note: 'AI Mode can split one question into several related searches before it writes an answer.',
    statsTitle: 'Your standing in AI Mode',
    stats: [
      { label: 'In the AI Mode answer', value: 'Yes', tone: 'good' },
      { label: 'Follow-ups covered', value: '1 of 3' },
      { label: 'Link to your site', value: 'No', tone: 'bad' },
      { label: 'Competitors named', value: '2' },
    ],
    sourcesTitle: 'Links shown beside the answer',
    sources: [
      { domain: 'reviews.example', kind: 'Review site' },
      { domain: 'competitor-a.example', kind: 'Competitor' },
      { domain: 'video.example', kind: 'Video' },
    ],
  },
  features: {
    title: 'What AI Mode tracking will show',
    items: [
      {
        label: 'Presence',
        question: 'Are you in the answer?',
        body: 'Whether AI Mode names your brand for the questions that matter to sales.',
      },
      {
        label: 'Links',
        question: 'Which pages are shown?',
        body: 'The sites linked beside and inside the response.',
      },
      {
        label: 'Follow-ups',
        question: 'What else gets asked?',
        body: 'Related angles, such as price or setup, where you are missing.',
      },
      {
        label: 'Competitors',
        question: 'Who is preferred?',
        body: 'How often you appear compared with competitors.',
      },
    ],
  },
  how: [
    'AI Mode is a Google Search experience for longer questions, with follow-ups in one conversation. Google describes it as breaking a question into several related searches and combining the results into one answer with links.',
    'So a brand can appear for a follow-up angle, such as price or setup, even when it is missing from the first answer. Covering the main question and its likely follow-ups on your site gives AI Mode more to work with.',
  ],
  table: {
    title: 'What AI Mode tracking will cover',
    rows: [
      ['Presence in the answer', 'Whether AI Mode names your brand.'],
      ['Links shown', 'Which sites are linked beside and inside the response.'],
      ['Follow-up coverage', 'How many related angles include you.'],
      ['Competitors named', 'Which competitors appear for the same questions.'],
      ['Change over time', 'Movement since your last check.'],
    ],
  },
  act: [
    'Until tracking arrives, search your key buyer questions in AI Mode yourself and note which follow-up angles name you. Write or improve pages for the angles that do not, such as pricing, setup or comparisons.',
    'Watch the links shown beside the answer. If the same sites keep appearing, they are shaping what AI Mode says, so consider whether you can earn a place on them.',
  ],
  steps: [
    {
      title: 'Check Google can reach you',
      body: 'AI Mode draws on Google Search. Use the AI crawler checker to confirm Googlebot is allowed.',
    },
    {
      title: 'Fix your structured data',
      body: 'Run the schema validator on your key pages so Google reads your facts correctly.',
    },
    {
      title: 'Cover the follow-ups',
      body: 'Answer pricing, setup and comparison questions on pages Google can index.',
    },
  ],
  shapes: [
    {
      tag: 'Indexing',
      title: 'Be indexed and snippet-eligible',
      body: 'AI Mode draws on Google Search, so Googlebot access and indexing come first.',
    },
    {
      tag: 'Topic coverage',
      title: 'Cover the whole topic',
      body: 'Pages that handle comparisons, pricing and use cases can match more of the related searches.',
    },
    {
      tag: 'Consistency',
      title: 'Keep facts consistent',
      body: 'Match your product details across your site, profiles and listings.',
    },
  ],
  missing: [
    {
      tag: 'Indexing',
      title: 'Page not indexed',
      body: 'A page Google cannot index or show in results is unlikely to be used.',
    },
    {
      tag: 'Coverage',
      title: 'One angle only',
      body: 'Pricing, comparison and setup questions each need a clear answer somewhere.',
    },
    {
      tag: 'Facts',
      title: 'Facts differ across sources',
      body: 'Conflicting prices or features make an answer harder to trust.',
    },
  ],
  faq: [
    {
      question: 'Is AI Mode the same as AI Overviews?',
      answer:
        'No. AI Overviews are summaries on the results page. AI Mode is a separate conversational search experience that supports follow-up questions.',
    },
    {
      question: 'Do I need special markup for AI Mode?',
      answer:
        'Google does not require special markup. Your page needs to be indexed and eligible to show a snippet. Accurate structured data still helps Google understand your facts.',
    },
    {
      question: 'Can I control what AI Mode shows from my site?',
      answer:
        "Google's standard preview controls, such as nosnippet and max-snippet, limit how your content is used in previews and AI features. They affect regular results too.",
    },
    {
      question: 'Do I need to rank first to appear in AI Mode?',
      answer:
        'No ranking position guarantees a place. Your page needs to be indexed, eligible to show, and to answer the question clearly.',
    },
    {
      question: 'Does Signalor.ai track AI Mode today?',
      answer:
        'Not yet. Signalor.ai tracks ChatGPT, Perplexity, Gemini and Claude answers, and mentions in Google AI Overviews. AI Mode tracking is on the way.',
    },
    {
      question: 'What should I track in AI Mode?',
      answer:
        'Full, conversational questions, plus the follow-ups a buyer is likely to ask next, such as price, setup or comparisons.',
    },
  ],
}
