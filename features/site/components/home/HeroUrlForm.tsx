'use client'

import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import { useRouter } from 'next/navigation'

import { analyzerLink } from '@/features/site/components/home/analyzer-link'
import { HOME_PRIMARY_BUTTON } from '@/features/site/components/home/home-styles'
import { ArrowRight } from '@/features/site/components/icons'

interface HeroUrlFormProps {
  submitLabel?: string
}

/** The hero's website box: opens the free analyzer with the site already filled in. */
export function HeroUrlForm({ submitLabel = 'Get my score' }: HeroUrlFormProps): JSX.Element {
  const router = useRouter()
  const inputId = useId()
  const errorId = useId()
  const [value, setValue] = useState('')
  const [error, setError] = useState('')

  function submit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    const link = analyzerLink(value)
    if ('error' in link) {
      setError(link.error)
      return
    }
    router.push(link.href)
  }

  return (
    <form onSubmit={submit} noValidate className="w-full max-w-md">
      <label htmlFor={inputId} className="sr-only">
        Your website
      </label>
      <div className="border-border bg-background focus-within:outline-foreground flex items-center gap-1.5 rounded-xl border p-1.5 shadow-sm shadow-black/5 focus-within:outline-2 focus-within:outline-offset-2">
        <input
          id={inputId}
          type="text"
          inputMode="url"
          autoComplete="url"
          spellCheck={false}
          placeholder="yourbrand.com"
          value={value}
          onChange={event => setValue(event.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="text-foreground placeholder:text-muted-foreground min-w-0 flex-1 bg-transparent px-2.5 text-[15px] outline-none"
        />
        <button type="submit" className={HOME_PRIMARY_BUTTON}>
          {submitLabel}
          <ArrowRight className="size-4" />
        </button>
      </div>
      <p id={errorId} role="alert" className="text-primary-ink mt-2 min-h-5 text-left text-[13px]">
        {error}
      </p>
    </form>
  )
}
