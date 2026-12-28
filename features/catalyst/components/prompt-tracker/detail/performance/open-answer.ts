/** One engine's answer on one day, as the Overview tab shows it. */
export interface AnswerRef {
  /** Local calendar day, `yyyy-mm-dd`. */
  key: string
  engine: string
}

export type OpenAnswer = (answer: AnswerRef) => void
