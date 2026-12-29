import { Plug } from '@/lib/icons'

/** A connected app's logo, or a plug when there is none. */
export function AppLogo({ src, label }: { src: string; label: string }): JSX.Element {
  if (!src)
    return <Plug size={16} className="shrink-0 text-[var(--cat-ink-3)]" aria-label={label} />
  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img src={src} alt={label} title={label} className="size-4 shrink-0 object-contain" />
  )
}
