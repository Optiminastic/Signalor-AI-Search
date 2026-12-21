// Deterministic timeline for the signalor.ai explainer. Nothing here uses wall-clock time:
// window.renderFrame(t) draws exactly second `t`, so a frame grabber can step through it.

const DURATION = 30
const FADE = 0.45
const stage = document.getElementById('stage')

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const seg = (t, a, b) => clamp((t - a) / (b - a))
const easeOut = x => 1 - Math.pow(1 - x, 3)
const lerp = (a, b, x) => a + (b - a) * x
const el = (html, parent) => {
  const wrap = document.createElement('div')
  wrap.innerHTML = html.trim()
  const node = wrap.firstChild
  parent.appendChild(node)
  return node
}
const reveal = (node, p, dy = 18) => {
  node.style.opacity = easeOut(p)
  node.style.transform = `translateY(${(1 - easeOut(p)) * dy}px)`
}
const ticks = (count, filled) =>
  Array.from(
    { length: count },
    (_, i) => `<span class="tick${i < filled ? ' on' : ''}"></span>`,
  ).join('')

const MARK_PATHS = [
  'M565.79,201.17c43.67-3.79,81.17,9.26,114.46,37.06,72.34,60.41,69.67,134.55,104.91,214.09,45.59,102.92,157.65,196.05,41.43,299.84-44.78,39.99-108.24,55.11-162.85,76.4-85,33.15-130.62,64.56-228.66,44.72-279.35-56.53-309.76-455.82-77.76-594.82,46.15-27.65,156.07-72.76,208.47-77.3ZM568,214.45c-58.22,5.52-189.54,65.9-234.39,104.54-164.55,141.78-133.25,460.72,89.16,526.74,99.37,29.49,151.25-3.57,239.8-36.07,73.92-27.13,214.99-62.76,202.49-169.19-5.05-43-71.95-132.08-93.19-179.28-34.95-77.64-30.97-157.5-101.48-215.3-30.04-24.62-63.48-35.13-102.39-31.44Z',
  'M541.41,267.61c43.38-3.96,85.03,14.63,115.42,44.99,46.12,46.07,53.19,108.76,79.59,166.31,18.03,39.32,45.84,78.9,61.27,118.16,30.53,77.71-34.74,131.9-98.61,160.49-47.32,21.18-166.45,71.33-213.74,72.07-259.82,4.08-322.49-377.1-108.88-501.03,37.36-21.68,122.92-57.16,164.96-61ZM757.75,699.92c65.98-66.57,15.37-111.39-17.66-175.94-24.71-48.28-35.17-87.92-53.21-137.3-20.87-57.16-75.06-108.91-139.43-104.17-40.85,3-130.99,43.35-165.77,66.84-207.44,140.12-95.06,536.35,176.85,442.68,53.98-18.6,161.1-53.63,199.23-92.1Z',
  'M523.7,334.09c45.4-2.29,88.35,25.85,114.34,61.55,18.67,25.65,23.9,52.81,36.35,81.06,14.28,32.38,58.57,110.48,57.82,141.04-.89,36.43-35.5,70.71-64.8,88.23-30.42,18.19-149.74,69.78-182.07,72.69-187.11,16.86-254.37-250.97-131.8-368.83,34.85-33.51,122.05-73.31,170.15-75.73ZM517.01,351.76c-34.96,3.97-105.39,39.33-132.45,62.5-116.74,99.92-67.45,357.74,103,342.25,28.53-2.59,134-44.3,162.96-58.57,28.08-13.84,64.06-44.33,66.14-77.96,1.67-26.97-36.61-86.82-48.9-114.48-20.07-45.18-26.48-92.97-66.05-126.68-25.35-21.6-51.12-30.86-84.7-27.05Z',
  'M383.15,695.95c-75.08-75.11-59.14-217.22,36.79-268.47,103.24-55.16,165.88-17.39,208.72,81.67,31.43,72.67,49.43,119.77-29.92,165.81-27.84,16.15-110.47,55.8-139.96,55.15-26.54-.58-57.13-15.65-75.63-34.16ZM499.28,418.23c-41.99,4.08-96.65,38.5-117.29,75.42-44.51,79.65-.35,244.88,112.29,207.54,30.61-10.15,98.42-37.76,121.74-57.7,34.09-29.15,25.13-49.63,12.29-87.48-19.82-58.41-52.18-145.26-129.03-137.79Z',
  'M466.02,469.13c51.39-6.95,91.95,17.75,110.77,65.3,16.09,40.65,14.25,67.74-20.9,95.46-12.94,10.21-75.24,48.51-88.75,50.81-71.7,12.21-98.77-92.71-79.84-146.29,11.3-32,44.89-60.7,78.72-65.28ZM474.88,486.85c-32.42,4.44-61.84,34.68-65.69,67.23-4.13,34.98,14.09,119.35,64,99.45,15.86-6.33,72.23-34.89,83.05-45.43,20.53-19.98,14.37-44.5,4.41-68.61-14.93-36.14-45.63-58.14-85.78-52.64Z',
]

// A scene has a time window, a headline block, a card, and an update(localTime) that animates them.
function createScene({ start, end, eyebrow, title, sub, cardHtml }) {
  const root = el('<div class="scene"></div>', stage)
  const head = el(
    `<div class="headwrap"><div class="eyebrow">${eyebrow}</div><h2>${title}</h2><p class="sub">${sub}</p></div>`,
    root,
  )
  const card = el(`<div class="cardwrap"><div class="card">${cardHtml}</div></div>`, root)
  const [eyebrowEl, titleEl, subEl] = [...head.children]
  return {
    start,
    end,
    root,
    card: card.firstChild,
    apply(t, update) {
      const lt = t - start
      const fadeIn = easeOut(seg(lt, 0, FADE))
      const fadeOut = 1 - easeOut(seg(lt, end - start - FADE, end - start))
      root.style.opacity = lt < 0 || t > end ? 0 : Math.min(fadeIn, fadeOut)
      reveal(eyebrowEl, seg(lt, 0.1, 0.6), 12)
      reveal(titleEl, seg(lt, 0.2, 0.9), 26)
      reveal(subEl, seg(lt, 0.5, 1.2), 18)
      card.firstChild.style.opacity = easeOut(seg(lt, 0.4, 1))
      card.firstChild.style.transform = `translateX(${(1 - easeOut(seg(lt, 0.4, 1))) * 60}px)`
      update(lt)
    },
  }
}

// Scene 1: the shift from search to AI answers.
const QUERY = 'best project tool for a 10 person agency?'
const s1 = createScene({
  start: 0,
  end: 5,
  eyebrow: 'The shift',
  title: 'Your customers<br />now ask AI.',
  sub: 'They get one answer, and one shortlist of brands.',
  cardHtml: `<div class="label"><span>AI assistant</span></div>
    <div class="bubble" data-q></div>
    <div data-answer style="margin-top:8px">
      <div class="row" data-pick><span>1. Northwind</span></div>
      <div class="row" data-pick><span>2. Brightly</span></div>
      <div class="row" data-pick><span>3. Tideline</span></div>
      <div class="row miss" data-miss><span>Your brand</span><span class="chip high">Not mentioned</span></div>
    </div>`,
})
const q = s1.card.querySelector('[data-q]')
const picks = [...s1.card.querySelectorAll('[data-pick]')]
const miss = s1.card.querySelector('[data-miss]')
const answer = s1.card.querySelector('[data-answer]')
const updateS1 = lt => {
  const typed = Math.floor(QUERY.length * seg(lt, 1.0, 2.4))
  const caret = lt < 2.6 ? '<span class="caret"></span>' : ''
  q.innerHTML = QUERY.slice(0, typed) + caret
  answer.style.opacity = seg(lt, 2.6, 2.8)
  picks.forEach((row, i) => reveal(row, seg(lt, 2.8 + i * 0.25, 3.2 + i * 0.25), 12))
  reveal(miss, seg(lt, 3.8, 4.3), 12)
}

// Scene 2: tracking visibility across AI engines.
const ENGINES = [
  ['ChatGPT', true],
  ['Perplexity', false],
  ['Gemini', true],
  ['Claude', false],
  ['Copilot', false],
  ['Grok', true],
]
const s2 = createScene({
  start: 5,
  end: 10.5,
  eyebrow: 'Track',
  title: 'See where<br />you show up.',
  sub: 'Signalor asks every major AI engine about your market, all day.',
  cardHtml: `<div class="label"><span>AI visibility score</span></div>
    <div style="display:flex;align-items:flex-end;gap:28px;margin:10px 0 14px">
      <div class="big" data-num>0</div><div class="ticks" data-ticks style="padding-bottom:8px"></div>
    </div>
    <div class="grid2">${ENGINES.map(([name, hit]) => `<div class="row" data-eng><span>${name}</span><span class="chip ${hit ? 'good' : ''}">${hit ? 'Cited' : 'Missing'}</span></div>`).join('')}</div>`,
})
const num2 = s2.card.querySelector('[data-num]')
const ticks2 = s2.card.querySelector('[data-ticks]')
const engRows = [...s2.card.querySelectorAll('[data-eng]')]
const updateS2 = lt => {
  const value = Math.round(38 * easeOut(seg(lt, 0.8, 3)))
  num2.textContent = value
  ticks2.innerHTML = ticks(24, Math.round((value / 100) * 24))
  engRows.forEach((row, i) => reveal(row, seg(lt, 1 + i * 0.18, 1.5 + i * 0.18), 10))
}

// Scene 3: the audit explains why.
const ISSUES = [
  ['Missing Organization schema', 'High'],
  ['No llms.txt file', 'High'],
  ['AI crawlers blocked in robots.txt', 'Medium'],
  ['Thin entity signals on the homepage', 'Medium'],
]
const s3 = createScene({
  start: 10.5,
  end: 16,
  eyebrow: 'Diagnose',
  title: 'Find out why<br />you are missing.',
  sub: 'A site audit built for AI engines, not just Google.',
  cardHtml: `<div class="label"><span>Site audit</span><span data-count class="chip high">0 issues</span></div>
    <div style="height:10px"></div>
    ${ISSUES.map(([text, level]) => `<div class="row" data-issue><span>${text}</span><span class="chip ${level === 'High' ? 'high' : 'med'}">${level}</span></div>`).join('')}`,
})
const issueRows = [...s3.card.querySelectorAll('[data-issue]')]
const countChip = s3.card.querySelector('[data-count]')
const updateS3 = lt => {
  issueRows.forEach((row, i) => reveal(row, seg(lt, 1 + i * 0.4, 1.5 + i * 0.4), 14))
  const found = Math.min(4, Math.floor(seg(lt, 1, 2.8) * 4.999))
  countChip.textContent = `${found} issues`
}

// Scene 4: the agent opens the fix.
const DIFF = [
  ['ctx', '  <html lang="en">'],
  ['add', '+   <script type="application/ld+json">'],
  ['add', '+     {JSON.stringify(organizationSchema)}'],
  ['add', '+   </script>'],
  ['ctx', '  <body>'],
]
const escapeHtml = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
const s4 = createScene({
  start: 16,
  end: 22,
  eyebrow: 'Fix',
  title: 'Signalor fixes<br />it for you.',
  sub: 'The agent opens the pull request. You just merge.',
  cardHtml: `<div class="label"><span>Pull request</span><span data-status class="chip good">Open</span></div>
    <div style="font-size:30px;font-weight:600;margin-top:10px">Add Organization schema</div>
    <div class="muted" style="font-size:20px;margin-top:6px">app/layout.tsx &nbsp;·&nbsp; opened by signalor.ai</div>
    <div class="mono">${DIFF.map(([kind, text]) => `<span class="${kind}" data-line>${escapeHtml(text)}</span>`).join('')}</div>
`,
})
const diffLines = [...s4.card.querySelectorAll('[data-line]')]
const statusChip = s4.card.querySelector('[data-status]')
const updateS4 = lt => {
  diffLines.forEach((line, i) => reveal(line, seg(lt, 1.2 + i * 0.35, 1.5 + i * 0.35), 6))
  const merged = lt >= 4.5
  statusChip.textContent = merged ? 'Merged' : 'Open'
  statusChip.className = `chip ${merged ? 'merged' : 'good'}`
}

// Scene 5: the score climbs.
const SERIES = [12, 14, 13, 19, 24, 28, 35, 41, 47, 53, 58, 64]
const CHART_W = 712
const CHART_H = 160
const CHART_MAX = 70
const pointAt = (v, i) => [(i / (SERIES.length - 1)) * CHART_W, CHART_H - (v / CHART_MAX) * CHART_H]
const s5 = createScene({
  start: 22,
  end: 27.5,
  eyebrow: 'Grow',
  title: 'Watch your<br />visibility climb.',
  sub: 'Every fix is tracked, so you see what moved the needle.',
  cardHtml: `<div class="label"><span>AI visibility, 12 weeks</span></div>
    <div style="display:flex;align-items:flex-end;gap:20px;margin:12px 0 10px">
      <div class="big" data-delta>+0</div><div class="muted" style="font-size:26px;padding-bottom:10px">points</div>
    </div>
    <svg width="${CHART_W}" height="${CHART_H + 12}" viewBox="0 -6 ${CHART_W} ${CHART_H + 12}">
      ${[0, 35, 70].map(v => `<line x1="0" x2="${CHART_W}" y1="${CHART_H - (v / CHART_MAX) * CHART_H}" y2="${CHART_H - (v / CHART_MAX) * CHART_H}" stroke="rgba(0,0,0,.08)" />`).join('')}
      <polyline data-line fill="none" stroke="#e04a3d" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" />
      <circle data-dot r="9" fill="#e04a3d" stroke="#fff" stroke-width="4" />
    </svg>`,
})
const deltaEl = s5.card.querySelector('[data-delta]')
const polyline = s5.card.querySelector('[data-line]')
const dot = s5.card.querySelector('[data-dot]')
const updateS5 = lt => {
  const progress = easeOut(seg(lt, 0.9, 3.8)) * (SERIES.length - 1)
  const whole = Math.floor(progress)
  const frac = progress - whole
  const pts = SERIES.slice(0, whole + 1).map(pointAt)
  if (whole < SERIES.length - 1) {
    const [x0, y0] = pointAt(SERIES[whole], whole)
    const [x1, y1] = pointAt(SERIES[whole + 1], whole + 1)
    pts.push([lerp(x0, x1, frac), lerp(y0, y1, frac)])
  }
  polyline.setAttribute('points', pts.map(p => p.join(',')).join(' '))
  const last = pts[pts.length - 1]
  dot.setAttribute('cx', last[0])
  dot.setAttribute('cy', last[1])
  const gained = Math.round(52 * (progress / (SERIES.length - 1)))
  deltaEl.textContent = `+${gained}`
}

// Scene 6: sign-off. No card, centred brand.
const endRoot = el('<div class="scene"></div>', stage)
const endWrap = el(
  `<div class="endwrap">
    <svg width="150" height="150" viewBox="0 0 1080 1080" fill="#e04a3d">${MARK_PATHS.map(d => `<path d="${d}" />`).join('')}</svg>
    <div class="endname">signalor.ai</div>
    <div class="endtag">AI search visibility, tracked and fixed.</div>
  </div>`,
  endRoot,
)

const scenes = [
  [s1, updateS1],
  [s2, updateS2],
  [s3, updateS3],
  [s4, updateS4],
  [s5, updateS5],
]

window.DURATION = DURATION
window.renderFrame = t => {
  scenes.forEach(([scene, update]) => scene.apply(t, update))
  const lt = t - 27.5
  const fadeIn = easeOut(seg(lt, 0, 0.6))
  const fadeOut = 1 - easeOut(seg(t, DURATION - 0.5, DURATION))
  endRoot.style.opacity = lt < 0 ? 0 : Math.min(fadeIn, fadeOut)
  endWrap.style.transform = `translateY(${(1 - fadeIn) * 20}px)`
}
window.renderFrame(0)
