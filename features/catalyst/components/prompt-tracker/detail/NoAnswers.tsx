/** Shown by a tab when the date range holds no answers. */
export function NoAnswers(): JSX.Element {
  return (
    <p className="rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-5 text-[13px] text-[var(--cat-ink-3)]">
      No responses in this date range. Pick a longer range or run the prompt now.
    </p>
  )
}
