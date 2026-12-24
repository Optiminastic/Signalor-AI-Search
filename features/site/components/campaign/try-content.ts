/** A product screenshot from public/, and what it shows. */
export interface Shot {
  src: string
  alt: string
}

export interface TryStep {
  title: string
  text: string
  /** A photo from public/home that sits behind the screenshot. */
  photo: string
  shot: Shot
}

/** The hero's product picture. */
export const TRY_HERO_PHOTO = '/home/agency-roses.jpg'

/** The engines named under the /try headline, in this order. */
export const TRY_HERO_ENGINES = ['ChatGPT', 'Perplexity', 'Claude', 'Gemini'] as const
/** The Agent answering a visibility question with example figures (not a real brand's data). */
export const TRY_HERO_SHOT: Shot = {
  src: '/home/agent-chat.jpg',
  alt: 'The Signalor agent answering how visible a brand is in AI search, with its visibility figures and tracked prompts',
}

/** One screenshot per signal card, in the order of SIGNAL_CARDS. */
export const SIGNAL_SHOTS: readonly Shot[] = [
  { src: '/PromptTracker.png', alt: 'Signalor prompt tracker listing the questions buyers ask AI' },
  {
    src: '/PromptSheet.png',
    alt: 'Signalor answers from several AI engines with the brand highlighted',
  },
  { src: '/carousel1.png', alt: 'Signalor GEO score and citation analysis for a brand' },
]

export const TRY_STEPS: readonly TryStep[] = [
  {
    title: 'Create your account and add your website',
    text: 'Sign up, enter your domain, and signalor.ai starts checking how AI engines answer questions about your market.',
    photo: '/home/answer-meadow.jpg',
    shot: { src: '/carousel1.png', alt: 'A Signalor GEO score for a sample brand' },
  },
  {
    title: 'See what 8 AI engines say about you',
    text: 'Read the answers from ChatGPT, Claude, Gemini, Perplexity and more, with your brand highlighted wherever it is named.',
    photo: '/home/agency-roses.jpg',
    shot: {
      src: '/PromptSheet.png',
      alt: 'Answers from several AI engines, with the brand highlighted',
    },
  },
  {
    title: 'Get the fix list and approve the fixes',
    text: 'See the five GEO pillars and what to fix first. signalor.ai re-checks every prompt weekly and drafts the fixes for you to approve.',
    photo: '/home/enterprise-doves.jpg',
    shot: { src: '/hero.png', alt: 'The Signalor overview with priority actions to approve' },
  },
]

export const SIGNALS_HEADING = 'Your buyers ask AI before they ask you'
export const SIGNALS_TEXT =
  'Every prompt, answer, source and sentiment for your brand, in one place.'
export const STEPS_EYEBROW = 'How it works'
export const STEPS_HEADING = 'From sign-up to a fix list in three steps'
