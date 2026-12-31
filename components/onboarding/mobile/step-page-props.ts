/** What every page under the brand card gets. */
export interface StepPageProps {
  /** The rows are on their way into the card. */
  leaving: boolean
  onNext: () => Promise<void>
}
