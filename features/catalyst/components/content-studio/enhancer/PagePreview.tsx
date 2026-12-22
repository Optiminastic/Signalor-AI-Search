'use client'

import { useEffect, useRef, useState } from 'react'

import type { PageSection } from '@/lib/api/content-sections'
import { Loader2 } from '@/lib/icons'

import { drawOverlay, type Overlay } from './preview-overlay'
import { DEVICE_WIDTH, PreviewFrame, type Device } from './PreviewFrame'
import { usePagePreview } from './usePagePreview'

export interface PagePreviewProps {
  slug: string | undefined
  email: string | undefined
  url: string
  /** Empty until the page is scanned: then it's shown without outlines. */
  sections: PageSection[]
  applied: ReadonlySet<number>
  selected: number | null
  onSelect: (index: number) => void
}

interface PageFrameProps extends Omit<PagePreviewProps, 'slug' | 'email' | 'url'> {
  html: string
  device: Device
  scale: number
}

/** Images and web fonts move the page after it loads; place the labels again then. */
const RELAYOUT_MS = [250, 900, 2200]

function useOverlay(
  frame: React.RefObject<HTMLIFrameElement | null>,
  props: PageFrameProps,
): () => void {
  const overlay = useRef<Overlay | null>(null)
  const { sections, applied, onSelect, selected } = props
  const select = useRef(onSelect)
  useEffect(() => {
    select.current = onSelect
  }, [onSelect])
  const draw = (): void => {
    const doc = frame.current?.contentDocument
    if (!doc?.body) return
    overlay.current?.dispose()
    overlay.current = drawOverlay(doc, { sections, applied, onSelect: i => select.current(i) })
    overlay.current.setActive(selected, false)
    RELAYOUT_MS.forEach(ms => window.setTimeout(() => overlay.current?.relayout(), ms))
  }
  useEffect(() => {
    draw()
    return () => overlay.current?.dispose()
    // Redraw when the scan or applied sections change; selection is handled below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sections, applied])
  useEffect(() => overlay.current?.setActive(selected, true), [selected])
  return draw
}

/** The page itself, laid out at the device's width and scaled to fit the frame. */
function PageFrame(props: PageFrameProps): JSX.Element {
  const { html, device, scale } = props
  const frame = useRef<HTMLIFrameElement>(null)
  const draw = useOverlay(frame, props)
  const width = DEVICE_WIDTH[device]
  return (
    <div className="absolute inset-0 flex justify-center overflow-hidden">
      <iframe
        ref={frame}
        title="Page preview"
        srcDoc={html}
        // Scripts never run here: no allow-scripts. Same origin only so the dashboard
        // can outline the sections; the copy has had every script removed already.
        sandbox="allow-same-origin"
        onLoad={draw}
        className="shrink-0 origin-top border-0 bg-white"
        style={{ width, height: `${100 / scale}%`, transform: `scale(${scale})` }}
      />
    </div>
  )
}

function Waiting({ error }: { error: string | null }): JSX.Element {
  return (
    <div className="absolute inset-0 grid place-items-center p-6 text-center text-[13px] text-[var(--cat-ink-3)]">
      {error ? (
        <p className="max-w-sm">
          Couldn&apos;t load a preview of this page. {error} The sections and rewrites on the right
          still work.
        </p>
      ) : (
        <span className="flex items-center gap-2">
          <Loader2 className="size-4 animate-spin" />
          Loading the page…
        </span>
      )}
    </div>
  )
}

function hostOf(url: string): string {
  return url.replace(/^https?:\/\//, '').replace(/\/$/, '')
}

/** Left column: the live page as it looks, with each scanned section outlined. */
export function PagePreview({ slug, email, url, ...rest }: PagePreviewProps): JSX.Element {
  const [device, setDevice] = useState<Device>('desktop')
  const preview = usePagePreview({ slug, email, url })
  const error = preview.isError ? preview.error.message : null
  return (
    <PreviewFrame host={hostOf(url)} device={device} onDevice={setDevice}>
      {scale =>
        preview.data ? (
          <PageFrame
            key={`${url}-${device}`}
            html={preview.data}
            device={device}
            scale={scale}
            {...rest}
          />
        ) : (
          <Waiting error={error} />
        )
      }
    </PreviewFrame>
  )
}
