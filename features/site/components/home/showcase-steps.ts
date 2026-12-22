export interface ShowcaseStep {
  value: string
  label: string
  /** Real product screenshot shown in the frame for this step. */
  image: string
  alt: string
}

/** The four steps shown as chips above the product frame, in order. */
export const SHOWCASE_STEPS: readonly ShowcaseStep[] = [
  {
    value: 'track',
    label: 'Track prompts',
    image: '/PromptTracker.png',
    alt: 'Signalor Prompt Tracker listing tracked buyer questions with type, sentiment, mentions and the AI engines checked',
  },
  {
    value: 'answers',
    label: 'Read every answer',
    image: '/PromptSheet.png',
    alt: 'One tracked prompt with the answer from each engine: Gemini, Perplexity, Claude, ChatGPT, Grok, DeepSeek and Llama, each naming Signalor',
  },
]
