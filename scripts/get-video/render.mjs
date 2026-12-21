// Renders scripts/get-video/index.html to public/get/explainer.mp4 plus a poster frame.
//
// Usage: FFMPEG=/path/to/ffmpeg node scripts/get-video/render.mjs
// Needs an ffmpeg with libx264 (on PATH, or via the FFMPEG env var).
// The frames are stepped through window.renderFrame(t), so the output is deterministic.

import { chromium } from '@playwright/test'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const FPS = 30
const WIDTH = 1920
const HEIGHT = 720
const POSTER_TIME = 3.4
const FFMPEG = process.env.FFMPEG ?? 'ffmpeg'
const OUT_DIR = path.resolve('public/get')
const PAGE_URL = pathToFileURL(path.resolve('scripts/get-video/index.html')).href

const framesDir = mkdtempSync(path.join(tmpdir(), 'get-video-'))
mkdirSync(OUT_DIR, { recursive: true })

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT } })
await page.goto(PAGE_URL)
await page.evaluate(() => document.fonts.ready)
const duration = await page.evaluate(() => window.DURATION)
const frameCount = duration * FPS

for (let frame = 0; frame < frameCount; frame += 1) {
  await page.evaluate(t => window.renderFrame(t), frame / FPS)
  const name = String(frame).padStart(4, '0')
  await page.screenshot({ path: path.join(framesDir, `${name}.jpg`), type: 'jpeg', quality: 92 })
}

await page.evaluate(t => window.renderFrame(t), POSTER_TIME)
await page.screenshot({
  path: path.join(OUT_DIR, 'explainer-poster.jpg'),
  type: 'jpeg',
  quality: 85,
})
await browser.close()

execFileSync(
  FFMPEG,
  [
    '-y',
    '-framerate',
    String(FPS),
    '-i',
    path.join(framesDir, '%04d.jpg'),
    '-c:v',
    'libx264',
    '-pix_fmt',
    'yuv420p',
    '-crf',
    '22',
    '-preset',
    'slow',
    '-movflags',
    '+faststart',
    '-an',
    path.join(OUT_DIR, 'explainer.mp4'),
  ],
  { stdio: 'inherit' },
)
rmSync(framesDir, { recursive: true, force: true })
console.log(`wrote explainer.mp4 (${frameCount} frames) and explainer-poster.jpg`)
