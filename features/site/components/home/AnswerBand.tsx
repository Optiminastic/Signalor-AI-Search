import { AnswerPreview } from '@/features/site/components/home/AnswerPreview'
import { HOME_MEDIA } from '@/features/site/components/home/home-media'
import { HOME_CONTAINER } from '@/features/site/components/home/home-styles'
import { LoopVideo } from '@/features/site/components/home/LoopVideo'
import { MotionToggle } from '@/features/site/components/home/MotionToggle'

/** A mock AI answer floating on the softened clip: the moment a buyer reads your name, or doesn't. */
export function AnswerBand(): JSX.Element {
  return (
    <section aria-labelledby="home-answer-heading" className={HOME_CONTAINER}>
      <div className="relative isolate flex flex-col items-center overflow-hidden rounded-2xl bg-neutral-900 px-5 py-16 text-center sm:px-10 sm:py-24">
        <div aria-hidden className="absolute inset-0 -z-10">
          <LoopVideo media={HOME_MEDIA.panel} className="scale-110 object-[50%_60%] blur-[6px]" />
          <div className="absolute inset-0 bg-black/40" />
        </div>
        <MotionToggle />
        <h2
          id="home-answer-heading"
          className="max-w-xl text-3xl leading-[1.15] font-medium tracking-tight text-balance text-white sm:text-4xl"
        >
          Read what AI tells your buyers
        </h2>
        <p className="mt-3 max-w-md text-[15px] leading-relaxed text-white/80">
          Every answer about your market, word for word, with the sources it trusted.
        </p>
        <div className="mt-10 flex w-full justify-center">
          <AnswerPreview />
        </div>
      </div>
    </section>
  )
}
