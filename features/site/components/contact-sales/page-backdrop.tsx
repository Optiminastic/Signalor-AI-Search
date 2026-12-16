import { cn } from '@/features/site/lib/utils'

/**
 * Soft pink wash with sweeping curves, as on the design comp. Decorative only.
 * `mirrored` flips the wash top-to-bottom so the FAQ continues the hero's colour;
 * the FAQ leaves `curves` off, since mirrored curves meet the hero's as a leaf shape.
 */
interface PageBackdropProps {
  mirrored?: boolean
  curves?: boolean
}

export function PageBackdrop({ mirrored = false, curves = true }: PageBackdropProps): JSX.Element {
  return (
    <div
      aria-hidden
      className={cn(
        'pointer-events-none absolute inset-0 overflow-hidden',
        mirrored && '-scale-y-100',
      )}
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,#fff5f4_0%,#ffffff_45%,#fdf1f0_100%)]" />
      {curves ? (
        <svg
          className="absolute inset-0 hidden h-full w-full [mask-image:linear-gradient(to_bottom,black_75%,transparent)] sm:block"
          viewBox="0 0 1536 1024"
          preserveAspectRatio="none"
        >
          <path d="M940 0C1080 120 1300 140 1536 90V0Z" fill="#e04a3d" fillOpacity="0.05" />
          <path d="M1536 360C1420 520 1380 700 1536 900Z" fill="#e04a3d" fillOpacity="0.05" />
          <path d="M0 740C260 680 520 820 700 1024H0Z" fill="#e04a3d" fillOpacity="0.06" />
          <path
            d="M0 900C200 860 420 940 560 1024"
            stroke="#e04a3d"
            strokeOpacity="0.12"
            fill="none"
          />
          <path
            d="M1320 110C1420 80 1490 70 1536 72M1400 600C1460 560 1500 540 1536 530"
            stroke="#e04a3d"
            strokeOpacity="0.12"
            fill="none"
          />
        </svg>
      ) : null}
    </div>
  )
}
