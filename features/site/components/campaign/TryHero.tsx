import { LandingHero } from '@/features/site/components/campaign/LandingHero'
import {
  HERO_EYEBROW,
  HERO_TEXT,
  LANDING_ENROLL_LINE,
} from '@/features/site/components/campaign/content'
import { TRY_HERO_PHOTO, TRY_HERO_SHOT } from '@/features/site/components/campaign/try-content'
import { PhotoPill } from '@/features/site/components/home/PhotoPill'

/** The /try hero: the shared landing hero with the campaign headline. */
export function TryHero(): JSX.Element {
  return (
    <LandingHero
      headingId="try-hero-heading"
      eyebrow={HERO_EYEBROW}
      heading={
        <>
          Rank your brand <span className="whitespace-nowrap">No. 1 on</span>{' '}
          <PhotoPill background={{ kind: 'clip', crop: 'first' }}>the internet</PhotoPill>
        </>
      }
      subline={LANDING_ENROLL_LINE}
      text={HERO_TEXT}
      photo={TRY_HERO_PHOTO}
      shot={TRY_HERO_SHOT}
    />
  )
}
