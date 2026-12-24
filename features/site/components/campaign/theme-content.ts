/**
 * The keyword landing pages at /lp/<slug>: one page per ad theme, so each ad
 * group lands on copy written around the phrases its ads bid on.
 *
 * signalor.ai is software, not an agency. Copy may use service keywords
 * ("link building agency", "AI SEO services") only to say plainly how the
 * product differs; it never claims done-for-you services or packages.
 */
import type { Card } from '@/features/site/components/campaign/content'
import type { Shot } from '@/features/site/components/campaign/try-content'
import type { FaqEntry } from '@/features/site/components/home/FaqSection'

export interface LandingTheme {
  slug: string
  /** The search phrases this page is written for; also the page's meta keywords. */
  keywords: readonly string[]
  metaTitle: string
  metaDescription: string
  eyebrow: string
  headline: string
  subline: string
  text: string
  /** A photo from public/home behind the hero screenshot. */
  photo: string
  shot: Shot
  cardsTitle: string
  cardsText: string
  cards: readonly Card[]
  faq: readonly FaqEntry[]
}

const AI_SEO: LandingTheme = {
  slug: 'ai-seo',
  keywords: [
    'ai search engine optimization',
    'ai seo optimization',
    'ai seo services',
    'ai seo software',
    'chatgpt visibility checker',
    'ai visibility tool',
    'aeo audit tool',
    'ai bot access checker',
  ],
  metaTitle: 'AI SEO software and ChatGPT visibility checker',
  metaDescription:
    'AI search engine optimization in one tool: a ChatGPT visibility checker, an AEO audit tool and an AI bot access checker, with an agent that drafts the fixes.',
  eyebrow: 'AI SEO software · AEO · GEO',
  headline: 'AI SEO software that gets your brand into AI answers',
  subline: 'AI search engine optimization for ChatGPT, Gemini, Claude and Perplexity.',
  text: 'signalor.ai is an AI visibility tool and an AEO audit tool in one. Check how visible you are in ChatGPT, see which sources AI cites, and let the agent draft the fixes for you to approve.',
  photo: '/home/agency-roses.jpg',
  shot: {
    src: '/home/agent-chat.jpg',
    alt: 'The Signalor agent answering how visible a brand is in AI search, with its visibility figures and tracked prompts',
  },
  cardsTitle: 'Every AI SEO tool you need, in one place',
  cardsText: 'Measure where you stand in AI search, find what holds you back, and fix it.',
  cards: [
    {
      eyebrow: 'Visibility',
      title: 'ChatGPT visibility checker',
      text: 'See how often ChatGPT, Gemini, Claude and Perplexity name your brand for the questions your buyers ask.',
    },
    {
      eyebrow: 'Audit',
      title: 'AEO audit tool',
      text: 'An audit scores your pages on five GEO pillars from 0 to 100 and lists what to fix first.',
    },
    {
      eyebrow: 'Crawlers',
      title: 'AI bot access checker',
      text: 'Check whether GPTBot, ClaudeBot and other AI crawlers can reach your site, and see which ones visit.',
    },
    {
      eyebrow: 'Competitors',
      title: 'AI visibility tool for your whole market',
      text: 'Compare visibility, share of voice and sentiment with your competitors on the same prompts.',
    },
    {
      eyebrow: 'Fixes',
      title: 'AI SEO optimization, drafted for you',
      text: 'The agent drafts schema, meta and content fixes. Nothing goes live until you approve it.',
    },
    {
      eyebrow: 'Tracking',
      title: 'Weekly re-checks',
      text: 'Every prompt is checked again each week, so you see what moved after each fix.',
    },
  ],
  faq: [
    {
      question: 'What is AI search engine optimization?',
      answer:
        'AI search engine optimization, also called AI SEO, GEO or AEO, is the work of getting your brand named and cited in answers from AI engines such as ChatGPT, Gemini, Claude and Perplexity. It covers what your pages say, how they are structured, and which other sites mention you.',
    },
    {
      question: 'Is signalor.ai AI SEO software or an AI SEO service?',
      answer:
        'It is AI SEO software. signalor.ai is not an agency and does not sell done-for-you AI SEO services. Its agent does much of the work a service would, such as audits, drafts and tracking, and you approve each change.',
    },
    {
      question: 'How does the ChatGPT visibility checker work?',
      answer:
        'You track the questions buyers ask about your category. signalor.ai sends them to ChatGPT and other AI engines, then shows whether your brand was mentioned, where it ranked in the answer, and which sources were cited.',
    },
    {
      question: 'What does the AEO audit tool check?',
      answer:
        'It checks your content, structured data and technical setup, scores them on five GEO pillars, and gives you a fix list in priority order.',
    },
    {
      question: 'Can I check whether AI bots can access my site?',
      answer:
        'Yes. The AI bot access checker shows whether crawlers such as GPTBot and ClaudeBot are allowed to read your pages, and the dashboard shows which AI crawlers have visited.',
    },
  ],
}

const SEO_AUTOMATION: LandingTheme = {
  slug: 'seo-automation',
  keywords: [
    'seo automation software',
    'automated seo optimization',
    'automated seo platform',
    'automated seo audit',
    'automated rank tracker',
  ],
  metaTitle: 'SEO automation software with an AI agent',
  metaDescription:
    'An automated SEO platform for AI search: automated SEO audits, an automated rank tracker for AI answers, and an agent that drafts each fix for your approval.',
  eyebrow: 'SEO automation software',
  headline: 'SEO automation software with an agent that does the work',
  subline: 'An automated SEO platform for the age of AI search.',
  text: 'signalor.ai audits your site, tracks your rank in AI answers and drafts the fixes on a schedule. You stay in control: nothing is sent or published without your approval.',
  photo: '/home/answer-meadow.jpg',
  shot: { src: '/hero.png', alt: 'The Signalor overview with priority actions to approve' },
  cardsTitle: 'Automated SEO, from audit to fix',
  cardsText: 'The repeat work runs by itself. The decisions stay with you.',
  cards: [
    {
      eyebrow: 'Audit',
      title: 'Automated SEO audit',
      text: 'Each analysis checks content, structured data and technical setup, and turns what it finds into to-dos.',
    },
    {
      eyebrow: 'Tracking',
      title: 'Automated rank tracker for AI answers',
      text: 'See where your brand ranks in each AI answer, re-checked every week without you lifting a finger.',
    },
    {
      eyebrow: 'On-site',
      title: 'Automated SEO optimization',
      text: 'Apply schema and meta fixes on Shopify and WordPress without code, or hand them to your developer.',
    },
    {
      eyebrow: 'Planning',
      title: 'A calendar that fills itself',
      text: 'The agent adds the next tasks to your content calendar as it finds new gaps.',
    },
    {
      eyebrow: 'Control',
      title: 'Approval before anything goes live',
      text: 'Every email, post and article waits for your yes. You approve the exact draft you read.',
    },
    {
      eyebrow: 'Reporting',
      title: 'Proof of what changed',
      text: 'Each analysis compares with the last, so you can show what moved and why.',
    },
  ],
  faq: [
    {
      question: 'What does signalor.ai automate?',
      answer:
        'It automates the repeat work of SEO for AI search: auditing your site, re-checking tracked prompts each week, spotting new gaps, and drafting fixes such as schema, meta, articles and outreach emails.',
    },
    {
      question: 'Does the automated SEO platform publish without asking me?',
      answer:
        'No. The agent drafts and schedules work, but every email, post and article waits for your approval before it is sent or published.',
    },
    {
      question: 'Does the automated rank tracker track Google rankings?',
      answer:
        'It tracks where your brand ranks inside AI answers from engines such as ChatGPT, Gemini, Claude and Perplexity. It is not a Google keyword position tracker.',
    },
    {
      question: 'How often does the automated SEO audit run?',
      answer:
        'An audit runs with each analysis of your brand, and tracked prompts are re-checked weekly. New findings appear as to-dos in your calendar.',
    },
  ],
}

const LINK_BUILDING: LandingTheme = {
  slug: 'link-building',
  keywords: [
    'ai link building',
    'link building services',
    'link building agency',
    'backlink service',
    'link building packages',
    'white label link building',
    'link building for seo agencies',
    'saas link building agency',
    'ecommerce link building',
    'local link building',
    'digital pr link building',
    'white hat link building',
    'editorial link building',
    'blogger outreach link building',
  ],
  metaTitle: 'AI link building software, not a link building agency',
  metaDescription:
    'AI link building software for white hat, editorial links. It finds the sites, drafts the outreach and tracks the backlinks, without a link building agency.',
  eyebrow: 'AI link building',
  headline: 'AI link building, without hiring a link building agency',
  subline: 'Software that finds the sites, drafts the outreach and tracks the links.',
  text: 'signalor.ai finds the sites AI engines already cite in your market, drafts a personal pitch to each one, and sends it only after you approve. White hat, editorial link building, run from your own account.',
  photo: '/home/enterprise-doves.jpg',
  shot: { src: '/carousel1.png', alt: 'Signalor GEO score and citation analysis for a brand' },
  cardsTitle: 'What link building services do, as software',
  cardsText: 'The research and the drafting are done for you. The relationships stay yours.',
  cards: [
    {
      eyebrow: 'Prospecting',
      title: 'Finds the sites worth a link',
      text: 'See which sources AI cites for your competitors and not for you, ranked by how much they matter.',
    },
    {
      eyebrow: 'Outreach',
      title: 'Blogger outreach link building, drafted',
      text: 'The agent finds a contact at each site and drafts the email. You edit and approve every one.',
    },
    {
      eyebrow: 'Quality',
      title: 'White hat, editorial link building',
      text: 'Real pitches to real editors. No paid links, no link networks, no automated spam.',
    },
    {
      eyebrow: 'Digital PR',
      title: 'Digital PR link building',
      text: 'Pitch your data and stories to the publications AI engines already trust in your category.',
    },
    {
      eyebrow: 'Content',
      title: 'Guest post pitches',
      text: 'Finds sites that invite guest articles on your topic and drafts the pitch to their editor.',
    },
    {
      eyebrow: 'Tracking',
      title: 'Backlinks and follow-ups tracked',
      text: 'Follow-up emails are drafted on time, and new backlinks show up in your dashboard.',
    },
  ],
  faq: [
    {
      question: 'Is signalor.ai a link building agency or a backlink service?',
      answer:
        'No. signalor.ai is software, not a link building agency or a backlink service. Its agent does the research and drafts the outreach, and the emails go out from your own account after you approve them. We never buy or sell links.',
    },
    {
      question: 'Do you sell link building packages?',
      answer:
        'No. There are no link building packages or per-link fees. signalor.ai is a subscription, and link building is one of the things its agent helps you do.',
    },
    {
      question: 'Is it white label link building for SEO agencies?',
      answer:
        'Agencies use signalor.ai to run link building for several clients from one workspace and export reports for them. It is a tool your team works in, not a white label service that does the work on your behalf.',
    },
    {
      question: 'Does it work for SaaS, ecommerce link building and local link building?',
      answer:
        'Yes. The agent starts from the sources AI cites in your own market, so the list fits a SaaS product, an online store or a local business. Teams that would otherwise hire a SaaS link building agency run it in-house. Stores can also connect Shopify, and local businesses can draft Google Business posts.',
    },
    {
      question: 'Is this white hat link building?',
      answer:
        'Yes. Every link comes from a real pitch to a real site, written for that site and approved by you. signalor.ai does not use paid links, private blog networks or bulk automated email.',
    },
  ],
}

const AI_SEO_CONTENT: LandingTheme = {
  slug: 'ai-seo-content',
  keywords: ['ai seo content', 'ai seo copywriting', 'ai content optimization'],
  metaTitle: 'AI SEO content and AI content optimization',
  metaDescription:
    'AI SEO content that AI engines quote: AI content optimization for existing pages and AI SEO copywriting for new ones, drafted by an agent, approved by you.',
  eyebrow: 'AI SEO content',
  headline: 'AI SEO content that AI engines quote',
  subline: 'AI content optimization and AI SEO copywriting, grounded in your own data.',
  text: 'signalor.ai sees which questions AI answers without you, then drafts the pages, FAQs and posts that fill the gap. You review every draft before it is published.',
  photo: '/home/pricing-green.jpg',
  shot: {
    src: '/PromptSheet.png',
    alt: 'Answers from several AI engines, with the brand highlighted',
  },
  cardsTitle: 'Content written for the answers you are missing',
  cardsText: 'Every draft starts from a real prompt where AI left your brand out.',
  cards: [
    {
      eyebrow: 'Optimize',
      title: 'AI content optimization',
      text: 'Front-loads key facts, fixes headings and adds dates on your existing pages, so engines can quote you.',
    },
    {
      eyebrow: 'Write',
      title: 'AI SEO copywriting',
      text: 'The agent drafts articles on the questions buyers ask, using what it knows about your brand.',
    },
    {
      eyebrow: 'FAQs',
      title: 'Answer gaps become FAQs',
      text: 'Your weakest prompts turn into an FAQ section, the format AI pulls from most.',
    },
    {
      eyebrow: 'Social',
      title: 'Posts for LinkedIn, X and Instagram',
      text: 'Weekly posts on your articles and topics, drafted per platform for you to approve.',
    },
    {
      eyebrow: 'Planning',
      title: 'A content calendar that stays full',
      text: 'New gaps become dated tasks, so you always know what to write next.',
    },
    {
      eyebrow: 'Control',
      title: 'You approve every draft',
      text: 'Edit, approve or reject each piece. Drafts with facts to check are flagged for you.',
    },
  ],
  faq: [
    {
      question: 'What is AI SEO content?',
      answer:
        'AI SEO content is content written so that AI engines such as ChatGPT, Gemini, Claude and Perplexity can find it, understand it and quote it. It answers a buyer question directly, states facts clearly and is easy to cite.',
    },
    {
      question: 'How is AI content optimization different from writing new content?',
      answer:
        'AI content optimization improves pages you already have, for example by moving the answer to the top, fixing headings and adding dates. AI SEO copywriting drafts new pages for questions you do not cover yet. signalor.ai does both.',
    },
    {
      question: 'Will the AI SEO copywriting sound like my brand?',
      answer:
        'The agent drafts from what it knows about your brand and what you tell it to remember. You can edit any draft before approving it, and nothing is published without your approval.',
    },
    {
      question: 'How does signalor.ai decide what content to write?',
      answer:
        'It starts from the prompts you track. Where AI answers a buyer question without naming you, or cites a competitor instead, that gap becomes a content task.',
    },
  ],
}

export const LANDING_THEMES: readonly LandingTheme[] = [
  AI_SEO,
  SEO_AUTOMATION,
  LINK_BUILDING,
  AI_SEO_CONTENT,
]

/** The theme served at /lp/<slug>, or undefined for an unknown slug. */
export function landingTheme(slug: string): LandingTheme | undefined {
  return LANDING_THEMES.find(theme => theme.slug === slug)
}
