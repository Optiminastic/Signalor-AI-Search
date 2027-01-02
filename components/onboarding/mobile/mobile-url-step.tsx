'use client'

import { motion } from 'motion/react'

import { ArrowLeft } from '@/lib/icons'
import { useOnboardingWizardStore } from '@/stores/useOnboardingWizardStore'

import { BrandLogo } from '../brand-logo'
import { SiteFavicon } from '../site-favicon'
import { SiteStackLabel } from '../site-stack-label'
import { hasSiteHost, joinSiteUrl, parseSiteUrlInput } from '../site-url-input'
import { useUrlForm, type UrlForm } from '../use-url-form'

import { CtaButton } from './cta-button'
import { IntroFrame } from './intro-frame'

function HelloHero({ name, site }: { name: string; site: string }): JSX.Element {
  return (
    <>
      <motion.div layoutId="brand-logo" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <BrandLogo site={site} name={name} size="lg" />
      </motion.div>
      <p className="text-foreground flex max-w-full items-baseline gap-2 px-2 text-[27px] leading-tight font-semibold tracking-tight">
        <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          Hello,
        </motion.span>
        <motion.span layoutId="brand-name" className="min-w-0 truncate">
          {name}
        </motion.span>
      </p>
    </>
  )
}

function AddressField({ form }: { form: UrlForm }): JSX.Element {
  const { parts, setParts, loading } = form
  return (
    <label className="focus-within:border-primary focus-within:ring-primary/20 flex h-[50px] items-center gap-2.5 rounded-xl border border-neutral-300 bg-white px-3.5 text-[16px] focus-within:ring-[3px]">
      <SiteFavicon value={joinSiteUrl(parts)} />
      <span className="flex min-w-0 flex-1">
        <span className="shrink-0 text-neutral-500 select-none">{parts.scheme}</span>
        <input
          inputMode="url"
          autoComplete="url"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="go"
          aria-label="Your website address"
          placeholder="yoursite.com"
          value={parts.host}
          onChange={e => setParts(parseSiteUrlInput(e.target.value, parts.scheme))}
          disabled={loading}
          className="text-foreground min-w-0 flex-1 bg-transparent outline-none"
        />
      </span>
    </label>
  )
}

/** Page 2 on a phone: the website, which creates the brand. */
export function MobileUrlStep({ newBrand }: { newBrand: boolean }): JSX.Element {
  const { companyName, setStep } = useOnboardingWizardStore()
  const form = useUrlForm()
  const { parts, built, loading, error, resuming, submit } = form

  return (
    <IntroFrame
      step="url"
      title="Your website"
      description="Enter your site address to start the analysis."
      hero={<HelloHero name={companyName} site={joinSiteUrl(parts)} />}
      newBrand={newBrand}
    >
      <form onSubmit={submit} className="mt-5 space-y-3.5">
        <AddressField form={form} />
        <SiteStackLabel {...built} />
        {resuming && (
          <p className="text-[13px] text-neutral-500">
            We found the brand you started. Press Continue to pick up where you left off.
          </p>
        )}
        {error && (
          <p
            role="alert"
            className="bg-destructive/5 text-destructive rounded-lg px-3 py-2 text-sm"
          >
            {error}
          </p>
        )}
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={() => setStep('company')}
            disabled={loading}
            className="text-foreground flex h-[50px] flex-1 items-center justify-center gap-2 rounded-[14px] border border-neutral-300 bg-white text-[15px] font-medium active:bg-neutral-100"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Back
          </button>
          <CtaButton
            type="submit"
            busy={loading}
            disabled={!hasSiteHost(parts.host)}
            className="flex-[1.8]"
          >
            {loading ? 'Setting up…' : 'Continue'}
          </CtaButton>
        </div>
      </form>
    </IntroFrame>
  )
}
