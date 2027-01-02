'use client'

import { motion } from 'motion/react'
import { useState, type FormEvent } from 'react'

import { EngineLogo } from '@/features/catalyst/components/EngineLogo'
import { useOnboardingWizardStore } from '@/stores/useOnboardingWizardStore'

import { CtaButton } from './cta-button'
import { IntroFrame } from './intro-frame'

const ENGINES = ['ChatGPT', 'Gemini', 'Perplexity', 'Claude']
const ENGINE_LOGO_PX = 26
/** The hero fades for this long before the next page comes in. */
const LEAVE_MS = 140

function EnginesHero(): JSX.Element {
  return (
    <>
      <ul className="grid w-full max-w-[360px] grid-cols-4 gap-2">
        {ENGINES.map((name, i) => (
          <motion.li
            key={name}
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.05 + i * 0.06 }}
            className="flex flex-col items-center gap-1.5 rounded-2xl bg-white pt-3 pb-2.5"
          >
            <EngineLogo name={name} size={ENGINE_LOGO_PX} />
            <span className="text-[12.5px] text-neutral-600">{name}</span>
          </motion.li>
        ))}
      </ul>
      <p className="text-foreground text-[27px] leading-[1.16] font-semibold tracking-tight text-balance">
        What do they
        <br />
        say about you?
      </p>
    </>
  )
}

/** Page 1 on a phone: the brand's name. */
export function MobileCompanyStep({ newBrand }: { newBrand: boolean }): JSX.Element {
  const { companyName, setCompanyName, setStep } = useOnboardingWizardStore()
  const [name, setName] = useState(companyName)
  const [leaving, setLeaving] = useState(false)

  const submit = (e: FormEvent): void => {
    e.preventDefault()
    if (!name.trim() || leaving) return
    setCompanyName(name.trim())
    setLeaving(true)
    setTimeout(() => setStep('url'), LEAVE_MS)
  }

  return (
    <IntroFrame
      step="company"
      title="Brand details"
      description="Tell us about your brand."
      hero={<EnginesHero />}
      leaving={leaving}
      newBrand={newBrand}
    >
      <form onSubmit={submit} className="mt-5">
        <label htmlFor="brand" className="text-foreground text-[15px] font-semibold">
          Brand name
        </label>
        <div className="relative mt-2 mb-3.5">
          <input
            id="brand"
            autoComplete="organization"
            enterKeyHint="next"
            placeholder="Acme Inc."
            value={name}
            onChange={e => setName(e.target.value)}
            className="text-foreground focus:border-primary focus:ring-primary/20 h-[50px] w-full rounded-xl border border-neutral-300 bg-white px-3.5 text-[17px] outline-none focus:ring-[3px]"
          />
          {/* Where the name lifts off from when it moves to the next page. */}
          <motion.span
            aria-hidden
            layoutId="brand-name"
            className="pointer-events-none invisible absolute top-3 left-3.5 max-w-[80%] truncate text-[17px]"
          >
            {name || ' '}
          </motion.span>
        </div>
        <CtaButton type="submit" disabled={!name.trim()}>
          Continue
        </CtaButton>
      </form>
    </IntroFrame>
  )
}
