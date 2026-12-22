import { DEMO, FEATURE_PATHS, FREE_SCORE, featureBreadcrumb, otherFeatures } from './shared'
import type { FeaturePageContent } from './types'

const OUTREACH = `Subject: Suggested addition to your list of [category] tools

Hi [Name],

I read your article "[article title]" and found it useful. It covers [competitor A] and [competitor B], but not [your brand].

[Your brand] is [one-line description]. Here are the facts you may need: [pricing], [key features], [link to your page]. I can also give you a test account.

If it fits your list, I would be glad to help with anything you need to check.

Thanks,
[Your name]`

export const CITATION_GAPS: FeaturePageContent = {
  path: FEATURE_PATHS.citationGaps,
  badge: 'Feature · Citation gaps',
  seo: {
    title: 'Citation Gap Analysis for AI Search',
    description:
      'Find the websites AI cites in answers where your competitors appear and you do not, then turn each gap into an action.',
    keywords: ['AI citation gap', 'citation gap analysis', 'AI search citations'],
  },
  breadcrumb: featureBreadcrumb('Citation gaps', FEATURE_PATHS.citationGaps),
  hero: {
    headline: 'Find the sources that cite competitors, not you',
    sub: 'AI answers lean on a set of websites. See which ones are cited where you are missing, then work through the list.',
    primary: FREE_SCORE,
    secondary: DEMO,
    board: [
      {
        title: 'Sites cited instead of you',
        rows: [
          {
            label: 'industry-review.example',
            meta: 'Cited for Competitor A and B',
            value: 'Review site',
            tone: 'bad',
          },
          {
            label: 'analyst-blog.example',
            meta: 'Cited for Competitor A',
            value: 'Blog',
            tone: 'bad',
          },
          {
            label: 'community-forum.example',
            meta: 'Cited for Competitor C',
            value: 'Forum',
            tone: 'warn',
          },
          {
            label: 'tech-directory.example',
            meta: 'Cited for Competitor B',
            value: 'Directory',
            tone: 'warn',
          },
        ],
      },
      {
        title: 'Suggested next step',
        rows: [
          { label: 'Ask to be added to the comparison list', value: 'Outreach' },
          { label: 'Pitch a data-led article', value: 'Outreach' },
          { label: 'Answer the open thread yourself', value: 'Community' },
          { label: 'Create a directory profile', value: 'Today', tone: 'good' },
        ],
      },
    ],
  },
  blocks: [
    {
      kind: 'cards',
      id: 'gaps-features',
      eyebrow: 'What you get',
      title: 'Clear answers, with the evidence behind them',
      cards: [
        {
          label: 'Gap list',
          title: 'Sites you are missing from',
          body: 'Websites AI cites on your prompts that do not mention you.',
        },
        {
          label: 'Competitors',
          title: 'Who is recommended',
          body: 'See where AI recommended a competitor alongside that source.',
        },
        {
          label: 'Placement',
          title: 'Where we can help',
          body: 'Some sites can take a listing or article through our marketplace.',
        },
        {
          label: 'Progress',
          title: 'Closed gaps',
          body: 'Re-run your analysis to see when a source starts citing you.',
        },
      ],
    },
    {
      kind: 'prose',
      id: 'gaps-what',
      eyebrow: 'The basics',
      title: 'What is a citation in AI search?',
      paragraphs: [
        'A citation is a source that an AI answer shows as support, usually a link to a page. A citation gap appears when AI cites a source that covers your competitors but not you.',
        'Closing gaps in other people’s sources can raise your presence even when your own pages are strong, because AI engines lean on independent sources when they compare options.',
      ],
    },
    {
      kind: 'table',
      id: 'gaps-terms',
      eyebrow: 'Terms',
      title: 'Mention, citation, backlink and citation gap',
      intro: 'Four terms that are often mixed up.',
      head: ['Term', 'What it means'],
      rows: [
        ['Mention', 'AI names your brand in the answer.'],
        ['Citation', 'AI shows a page as a source for the answer.'],
        ['Backlink', 'A link from another website to yours, used in traditional SEO.'],
        ['Citation gap', 'A source AI cites for competitors but not for you.'],
      ],
    },
    {
      kind: 'cards',
      id: 'gaps-actions',
      eyebrow: 'Close the gap',
      title: 'How to close each kind of gap',
      intro:
        'Each type of source needs a different approach. Do the useful thing, not the quick thing.',
      cards: [
        {
          label: 'Review and list sites',
          title: 'Ask to be included',
          body: 'Offer accurate facts, pricing and a test account.',
        },
        {
          label: 'Directories',
          title: 'Complete your profile',
          body: 'Claim or create a profile with the same facts as your site.',
        },
        {
          label: 'Forums and Q&A',
          title: 'Take part honestly',
          body: 'Say who you are and answer the actual question.',
        },
        {
          label: 'Your own pages',
          title: 'Publish a better answer',
          body: 'Write a page that answers the prompt better than the cited source.',
        },
      ],
    },
    {
      kind: 'prose',
      id: 'gaps-priority',
      eyebrow: 'Priorities',
      title: 'Which gap to close first',
      paragraphs: [
        'Start with sources that appear across many prompts or several AI engines, because one fix can help more than one answer.',
        'Then look at how likely you are to succeed. A directory profile you can create today beats a long pitch to a publication. Last, check relevance: a source in your own category is worth more than a general list.',
      ],
    },
    {
      kind: 'copy',
      id: 'gaps-outreach',
      eyebrow: 'Template',
      title: 'Outreach email template',
      intro: 'Use this when you ask a site to consider adding you. Keep it short and factual.',
      text: OUTREACH,
      note: 'Never pay for a mention without checking the site’s rules on sponsored content, and be open about any relationship.',
    },
    {
      kind: 'steps',
      id: 'gaps-how',
      eyebrow: 'How it works',
      title: 'From gap list to placement',
      heading: 'Three steps',
      steps: [
        { title: 'Choose competitors', body: 'Add the competitors buyers compare you with.' },
        { title: 'Review the gaps', body: 'Open each source and see why it is cited.' },
        {
          title: 'Reach out',
          body: 'Pitch, list or contribute. You approve anything that goes out.',
        },
      ],
    },
  ],
  faq: [
    {
      question: 'What is a citation gap?',
      answer:
        'A source that AI cites when it answers your prompts, which covers a competitor but does not include your brand.',
    },
    {
      question: 'Is this the same as a backlink gap?',
      answer:
        'No. A backlink gap compares links between websites. A citation gap compares the sources AI answers use.',
    },
    {
      question: 'Will closing a gap guarantee a mention?',
      answer:
        'No. It improves the evidence available about you, but each engine decides what to use.',
    },
    {
      question: 'Can I close a gap with my own content?',
      answer:
        'Sometimes. If AI cites a page for a question you could answer better, publish a clearer and more complete page and make it easy to find.',
    },
    {
      question: 'How often should I review citation gaps?',
      answer:
        'Monthly is a good rhythm, and again after you publish new content or win a new placement.',
    },
    {
      question: 'Does a citation always mean a link?',
      answer:
        'Usually the source is shown as a link, but engines present sources differently. Track the cited page addresses, not only brand mentions.',
    },
  ],
  explore: otherFeatures('citationGaps'),
}
