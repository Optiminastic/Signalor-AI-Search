'use client'

import { useState } from 'react'

const LOGO_PX = 12

interface ToolMentionProps {
  name: string
  logo: string
}

/** A product's name with its logo before it, kept together on one line and sized to the text. */
export function ToolMention({ name, logo }: ToolMentionProps): JSX.Element {
  const [broken, setBroken] = useState(false)
  if (broken) return <>{name}</>
  return (
    <span className="whitespace-nowrap">
      {/* White in both themes, so a dark mark (Notion, GitHub) stays visible in dark mode. */}
      <span className="mr-[0.25em] inline-grid size-[1.2em] place-items-center rounded-[4px] border border-[var(--cat-border)] bg-white align-[-0.16em]">
        {/* Local files and an external logo host: a plain img, like the dashboard's other logos. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logo}
          alt=""
          width={LOGO_PX}
          height={LOGO_PX}
          loading="lazy"
          onError={() => setBroken(true)}
          className="size-[0.85em] object-contain"
        />
      </span>
      {name}
    </span>
  )
}
