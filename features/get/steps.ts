export type StepId = 'add' | 'see' | 'ask' | 'approve'

export interface GetStep {
  id: StepId
  title: string
  text: string
}

/** How it works, in order. The page shows these and publishes them as structured data. */
export const GET_STEPS: readonly [GetStep, ...GetStep[]] = [
  {
    id: 'add',
    title: 'Add your website',
    text: 'Paste your address. Signalor.ai works out your market and the questions buyers ask in it.',
  },
  {
    id: 'see',
    title: 'See who AI names',
    text: 'Every question is put to six AI engines, so you know where you appear and who beats you.',
  },
  {
    id: 'ask',
    title: 'Hand it to the Agent',
    text: 'Say what you want in one line. It splits the work into tracking, writing and reporting.',
  },
  {
    id: 'approve',
    title: 'Approve the fixes',
    text: 'Read the exact change, then approve it. The next check shows whether it moved the answer.',
  },
]
