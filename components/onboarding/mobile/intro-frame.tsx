import { motion } from 'motion/react'
import Link from 'next/link'
import type { ReactNode } from 'react'

import { SignalorMark } from '@/components/SignalorMark'
import type { WizardStep } from '@/stores/useOnboardingWizardStore'

import { WizardFooter } from '../wizard-footer'

import { StepBar } from './step-bar'

const LEGAL_LINK = 'text-foreground/80 underline underline-offset-2'
const PANEL_CORNER_PX = 26

interface IntroFrameProps {
  step: WizardStep
  title: string
  description: string
  /** What fills the red tint above the form. */
  hero: ReactNode
  /** The hero fades out before the next page comes in. */
  leaving?: boolean
  newBrand: boolean
  children: ReactNode
}

function Legal(): JSX.Element {
  return (
    <p className="mt-6 px-4 text-center text-xs leading-relaxed text-neutral-500">
      By continuing you agree to our{' '}
      <Link href="/terms" className={LEGAL_LINK}>
        Terms
      </Link>{' '}
      and{' '}
      <Link href="/policy" className={LEGAL_LINK}>
        Privacy policy
      </Link>
      .
    </p>
  )
}

/** The first two pages: a red tint on top, the form in a white card over its edge. */
export function IntroFrame(props: IntroFrameProps): JSX.Element {
  const { step, title, description, hero, leaving = false, newBrand, children } = props
  return (
    <main className="min-h-dvh bg-[#fcfcfb] pb-8">
      <div className="flex h-[308px] flex-col bg-[#fbe6e2] px-5 pt-5 pb-9">
        <Link href="/" className="flex w-fit items-center gap-3">
          <SignalorMark className="text-primary size-6" />
          <span className="text-foreground text-[17px] font-semibold">Signalor.ai</span>
        </Link>
        <motion.div
          className="relative z-10 flex flex-1 flex-col items-center justify-center gap-5 text-center"
          // No fade-in here: the brand's name must stay visible while it flies in.
          initial={false}
          animate={{ opacity: leaving ? 0 : 1 }}
          transition={{ duration: 0.14 }}
        >
          {hero}
        </motion.div>
      </div>

      <div className="relative mx-3.5 -mt-9 p-6">
        <motion.div
          layoutId="panel"
          style={{ borderRadius: PANEL_CORNER_PX }}
          className="absolute inset-0 bg-white shadow-[0_0_0_1px_#e4e2de,0_10px_26px_#0000000f]"
        />
        <div className="relative">
          <StepBar step={step} />
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h1 className="text-foreground mt-6 text-[22px] leading-tight font-semibold tracking-tight">
              {title}
            </h1>
            <p className="mt-1.5 text-[14.5px] text-neutral-500">{description}</p>
          </motion.div>
          {children}
          <WizardFooter newBrand={newBrand} />
        </div>
      </div>
      <Legal />
    </main>
  )
}
