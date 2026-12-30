/**
 * What sits behind the hero copy: a dotted grid that fades out and a soft wash of the
 * brand colour from the top. Decorative: screen readers skip it.
 */
export function HeroBackdrop(): JSX.Element {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(color-mix(in_oklab,var(--foreground)_16%,transparent)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_28%,black,transparent)] [background-size:22px_22px]" />
      <div className="absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(55%_70%_at_50%_0%,color-mix(in_oklab,var(--primary)_16%,transparent),transparent)]" />
    </div>
  )
}
