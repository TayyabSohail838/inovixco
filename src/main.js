import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger, SplitText)
gsap.config({ nullTargetWarn: false }) // pages do not all have every section
const $ = (s, c = document) => c.querySelector(s)
const $$ = (s, c = document) => [...c.querySelectorAll(s)]
const root = document.documentElement
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches
if (fine) root.classList.add('fine')

const mouse = { x: innerWidth * 0.78, y: innerHeight * 0.66, moved: false }
addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.moved = true }, { passive: true })

// Run once when el is within a screen of the viewport
const near = (el, fn) => el && new IntersectionObserver((es, io) => { if (es.some(e => e.isIntersecting)) { io.disconnect(); fn() } }, { rootMargin: '100% 0px' }).observe(el)
// Drag code is only fetched when a draggable part is close
let drag
const loadDrag = () => drag ??= Promise.all([import('gsap/Draggable'), import('gsap/InertiaPlugin')]).then(([d, i]) => { gsap.registerPlugin(d.Draggable, i.InertiaPlugin); return d.Draggable })
// Images hidden by a reveal never count as visible, so native lazy loading would start them late
$$('.pic img').forEach(m => near(m.closest('.card'), () => { m.loading = 'eager' }))
near($('.wall'), () => $$('.wall img').forEach(m => { m.loading = 'eager' }))
// Looping animations stop while off screen
$$('.wall, .illo').forEach(el => new IntersectionObserver(([e]) => el.classList.toggle('idle', !e.isIntersecting)).observe(el))

/* ---------- smooth scroll and anchors ---------- */
if (!calm) {
  history.scrollRestoration = 'manual'
  addEventListener('pagehide', () => sessionStorage.setItem('y' + location.pathname, Math.round(scrollY)))
}
let lenis
if (!calm) {
  lenis = new Lenis({ lerp: 0.1 })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add(t => lenis.raf(t * 1000))
  gsap.ticker.lagSmoothing(0)
}
const head = $('.head'), menu = $('.menu')
const setMenu = open => {
  head.classList.toggle('open', open)
  menu.setAttribute('aria-expanded', open)
  menu.textContent = open ? 'Close' : 'Menu'
  open ? lenis?.stop() : lenis?.start()
}
menu.addEventListener('click', () => setMenu(!head.classList.contains('open')))
addEventListener('keydown', e => e.key === 'Escape' && setMenu(false))
// offsetTop ignores the stacking transform on sections
const topOf = el => { let y = el.matches('.sheet') ? 0 : -100; for (; el; el = el.offsetParent) y += el.offsetTop; return y }
const glide = (y, soon) => lenis ? lenis.scrollTo(y, soon ? { immediate: true, force: true } : { duration: 1.4 }) : scrollTo(0, y)
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const el = $(a.getAttribute('href'))
  if (!el) return
  e.preventDefault()
  setMenu(false)
  glide(topOf(el))
  history.replaceState(null, '', a.getAttribute('href'))
}))

/* ---------- moving between pages ---------- */
// The same mint wave as the intro closes over the page, and the next page opens from behind it
addEventListener('click', e => {
  const a = e.target.closest?.('a[href^="/"]')
  if (!a || a.target || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  const to = new URL(a.href), here = to.pathname === location.pathname
  if (here) {
    e.preventDefault(); setMenu(false)
    const el = to.hash && document.getElementById(to.hash.slice(1))
    return glide(el ? topOf(el) : 0)
  }
  if (calm) return
  e.preventDefault()
  if ($('.leave')) return
  const cover = document.createElement('div'), p = { a: 0, b: 0 }
  cover.className = 'leave'
  cover.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path class="l-mint"/><path class="l-dark"/></svg>'
  document.body.append(cover)
  const [mint, dark] = $$('path', cover)
  const from = k => { const y = 112 - k * 124, c = 22 * Math.sin(Math.PI * k); return `M0 ${y}Q50 ${y - c} 100 ${y}V140H0Z` }
  lenis.stop()
  gsap.timeline({ onUpdate: () => { mint.setAttribute('d', from(p.a)); dark.setAttribute('d', from(p.b)) }, onComplete: () => { try { sessionStorage.go = 1 } catch {} location.href = to.href } })
    .to(p, { a: 1, duration: 0.6, ease: 'power2.inOut' }).to(p, { b: 1, duration: 0.6, ease: 'power2.inOut' }, 0.12)
})
// Coming back with the browser's Back button can show the page exactly as it was left
addEventListener('pageshow', e => { if (e.persisted) { $('.leave')?.remove(); try { delete sessionStorage.go } catch {} setMenu(false) } })

/* ---------- header theme, hide and show ---------- */
const sheets = $$('.sheet')
let lastY = 0, tops = []
const measure = () => { tops = sheets.map(s => s.offsetTop); onScroll() }
const onScroll = () => {
  const y = scrollY
  if (Math.abs(y - lastY) > 4) {
    head.classList.toggle('hide', y > lastY && y > 120)
    lastY = y
  }
  head.classList.toggle('solid', y > 40)
  let cur = sheets[0]
  sheets.forEach((s, i) => { if (tops[i] <= y + 40) cur = s })
  if (head.dataset.theme !== cur.dataset.head) head.dataset.theme = cur.dataset.head
}
addEventListener('scroll', onScroll, { passive: true })
measure()
new ResizeObserver(measure).observe(document.body)

/* ---------- halftone dot field ---------- */
let covered = !calm
$$('.dots').forEach(cv => {
  const ctx = cv.getContext('2d'), G = 8
  let w, h, cols, rows, field, lit = new Set(), live = false, bx, by
  const size = () => {
    const d = Math.min(devicePixelRatio, 1.5)
    w = cv.clientWidth; h = cv.clientHeight
    cv.width = w * d; cv.height = h * d
    ctx.setTransform(d, 0, 0, d, 0, 0)
    cols = Math.ceil(w / G); rows = Math.ceil(h / G)
    field = new Float32Array(cols * rows); lit.clear()
    bx = w * 0.78; by = h * (+cv.dataset.y || 0.66)
  }
  const paint = time => {
    const r = cv.getBoundingClientRect()
    let tx = mouse.x - r.left, ty = mouse.y - r.top
    if (!mouse.moved || !fine) { const y = +cv.dataset.y; tx = w * (y ? 0.68 + 0.26 * Math.cos(time * 0.5) : 0.5 + 0.34 * Math.cos(time * 0.5)); ty = h * (y ? y + 0.1 * Math.sin(time * 0.8) : 0.62 + 0.2 * Math.sin(time * 0.8)) }
    bx += (tx - bx) * 0.09; by += (ty - by) * 0.09
    ctx.clearRect(0, 0, w, h)
    const R = Math.min(88, w * 0.16, h * 0.14), top = h * 0.7
    const base = new Path2D(), hot = [new Path2D(), new Path2D(), new Path2D()]
    // Only visit cells near the head or still fading, not the whole grid
    const x0 = Math.max(0, Math.floor((bx - R * 1.1) / G)), x1 = Math.min(cols - 1, Math.ceil((bx + R * 1.1) / G))
    const y0 = Math.max(0, Math.floor((by - R * 1.1) / G)), y1 = Math.min(rows - 1, Math.ceil((by + R * 1.1) / G))
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const dx = i * G + 4 - bx, dy = j * G + 4 - by, a = Math.atan2(dy, dx)
      const edge = R * (0.78 + 0.16 * Math.sin(a * 3 + time * 1.3) + 0.12 * Math.sin(a * 5 - time))
      const v = Math.min(1, (1 - Math.hypot(dx, dy) / edge) * 1.8), k = j * cols + i
      if (v > field[k]) { field[k] = v; lit.add(k) }
    }
    for (const k of lit) {
      const f = field[k], x = (k % cols) * G + 4, y = Math.floor(k / cols) * G + 4
      const s = 0.7 + f * 2.7, p = hot[f > 0.6 ? 2 : f > 0.28 ? 1 : 0]
      p.moveTo(x + s, y); p.arc(x, y, s, 0, 7)
      field[k] = f * 0.95
      if (field[k] < 0.06) { field[k] = 0; lit.delete(k) }
    }
    if (cv.dataset.base) { // the home opening has the globe there instead
      const xs = []
      for (let i = 0; i < cols; i++) { const x = i * G + 4; xs.push(Math.sin(x * 0.006 + time * 0.5) * 34 + Math.sin(x * 0.013 - time * 0.35) * 18) }
      for (let j = Math.max(0, Math.floor((top - 60) / G)); j < rows; j++) for (let i = 0; i < cols; i++) {
        const y = j * G + 4, s = Math.min(1.5, (y - top - xs[i]) / (h - top) * 2.2)
        if (s > 0.25) base.rect(i * G + 4 - s, y - s, s * 2, s * 2)
      }
      ctx.fillStyle = `rgba(${cv.dataset.base},.5)`; ctx.fill(base)
    }
    hot.forEach((p, n) => { ctx.fillStyle = `rgba(${cv.dataset.color},${[0.28, 0.6, 1][n]})`; ctx.fill(p) })
  }
  size()
  new ResizeObserver(() => { size(); if (calm) paint(0) }).observe(cv)
  if (calm) return paint(0)
  new IntersectionObserver(([e]) => { live = e.isIntersecting }).observe(cv)
  gsap.ticker.add((t, dt, n) => live && !covered && (fine || n % 2) && paint(t))
})

/* ---------- globe ---------- */
const orb = $('.globe canvas')
if (orb) import('./globe.js').then(({ default: globe, energy }) => {
  const frame = globe(orb, { still: calm, mouse })
  if (!frame) return orb.closest('.orbit').remove() // no WebGL: the opening goes back to headline only
  const flow = energy($('.energy'), calm)
  if (calm) return orb.classList.add('on')
  let live = false, skipped = 0
  new IntersectionObserver(([e]) => { live = e.isIntersecting }).observe(orb)
  gsap.ticker.add((t, dt, n) => {
    skipped += dt
    if (!live || covered || (!fine && n % 2)) return
    orb.classList.add('on')
    frame(skipped, fine && mouse.moved); flow(skipped); skipped = 0
  })
}).catch(() => orb.closest('.orbit')?.remove())

/* ---------- industry drawings ---------- */
near($('.ind'), async () => {
  const { default: sketch } = await import('./industry.js')
  const frames = $$('.ind [data-scene]').map(li => sketch(li, calm))
  if (calm) return
  let live = false, ms = 0
  new IntersectionObserver(([e]) => { live = e.isIntersecting }).observe($('.ind'))
  gsap.ticker.add((t, dt, n) => { ms += dt; if (n % 2) return; if (live) frames.forEach(f => f(ms)); ms = 0 })
})

/* ---------- cursor ---------- */
if (fine) {
  const b = $('.cursor b'), ring = $('.cursor i'), bub = $('.bubble'), cur = $('.cursor'), word = $('span', bub)
  gsap.set([b, ring, bub], { x: -100, y: -100 })
  const to = (el, d) => [gsap.quickTo(el, 'x', { duration: d, ease: 'power3' }), gsap.quickTo(el, 'y', { duration: d, ease: 'power3' })]
  const all = [[gsap.quickSetter(b, 'x', 'px'), gsap.quickSetter(b, 'y', 'px')], to(ring, 0.28), to(bub, 0.3)] // the dot sits exactly on the pointer
  let over
  const label = target => {
    if (target === over) return
    over = target
    const t = target?.closest?.('[data-cursor]')
    if (t && word.textContent !== t.dataset.cursor) word.textContent = t.dataset.cursor
    bub.classList.toggle('on', !!t)
    cur.classList.toggle('off', !!t)
    cur.classList.toggle('link', !!target?.closest?.('a, button, label, summary'))
  }
  addEventListener('pointermove', e => { all.forEach(([x, y]) => { x(e.clientX); y(e.clientY) }); label(e.target) }, { passive: true })
  // Content moves under a still pointer while scrolling
  let due
  addEventListener('scroll', () => { due ??= setTimeout(() => { due = null; if (mouse.moved) label(document.elementFromPoint(mouse.x, mouse.y)) }, 80) }, { passive: true })
}

/* ---------- card glow ---------- */
if (fine) $$('.flood, .srv a').forEach(c => c.addEventListener('pointermove', e => {
  const r = c.getBoundingClientRect()
  c.style.setProperty('--mx', e.clientX - r.left + 'px')
  c.style.setProperty('--my', e.clientY - r.top + 'px')
}))

/* ---------- FAQ ---------- */
$$('.qa button').forEach(b => b.addEventListener('click', () => {
  const box = b.closest('.qa > div'), open = !box.classList.contains('open')
  $$('.qa > div').forEach(d => { d.classList.remove('open'); $('button', d).setAttribute('aria-expanded', 'false') })
  box.classList.toggle('open', open)
  b.setAttribute('aria-expanded', open)
}))

/* ---------- ring of projects ---------- */
const words = $('.words')
if (words && !calm) {
  words.classList.add('pin')
  near(words, async () => {
    const frame = (await import('./ring.js')).default(words, y => glide(y))
    let live = false
    new IntersectionObserver(([e]) => { live = e.isIntersecting }).observe(words)
    gsap.ticker.add((t, dt) => live && frame(dt))
  })
}

/* ---------- contact ---------- */
const EMAIL = 'inovixco@gmail.com'
$$('.copy').forEach(b => b.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(EMAIL); b.textContent = 'Copied' } catch { b.textContent = 'Copy failed' }
  setTimeout(() => { b.textContent = 'Copy email' }, 1800)
}))
$('form')?.addEventListener('submit', async e => {
  e.preventDefault()
  const f = e.target, status = $('.status'), req = $$('[required]', f)
  req.forEach(x => x.setAttribute('aria-invalid', !x.checkValidity()))
  const bad = req.find(x => !x.checkValidity())
  if (bad) {
    status.textContent = bad.name === 'email' ? 'Enter an email address like name@example.com.' : bad.name === 'name' ? 'Add your name so we know who to reply to.' : 'Add a few lines about your project.'
    return bad.focus()
  }
  const data = new FormData(f), id = import.meta.env.VITE_FORMSPREE_ID
  if (!id) {
    const body = `Name: ${data.get('name')}\nEmail: ${data.get('email')}\nCompany: ${data.get('company') || '-'}\nBudget: ${data.get('budget') || '-'}\nInterested in: ${data.getAll('interest').join(', ') || '-'}\n\n${data.get('message')}`
    location.href = `mailto:${EMAIL}?subject=${encodeURIComponent('Project enquiry from ' + data.get('name'))}&body=${encodeURIComponent(body)}`
    status.textContent = `Your email app should open with the message ready to send. If it doesn't, write to ${EMAIL}.`
    return
  }
  status.textContent = 'Sending…'
  try {
    const r = await fetch(`https://formspree.io/f/${id}`, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
    if (!r.ok) throw new Error(r.status)
    f.reset(); status.textContent = "Message sent. We'll reply by email."
  } catch { status.textContent = `The message didn't send. Email us at ${EMAIL} instead.` }
})

/* ---------- motion ---------- */
// The mark rises in CSS, so it plays while this script loads. The rest of the page is built in the still moment after it.
const quick = root.classList.contains('quick') // arriving from another page of this site: no logo
const rise = quick ? [] : $('.loader .mark').getAnimations().map(a => a.finished.catch(() => {}))
if (!calm) Promise.all([document.fonts.load('16px "Geist Variable"').catch(() => {}), ...rise]).then(async () => {
  // Everything below is one short step at a time, so a slower phone never freezes
  const breathe = () => new Promise(r => setTimeout(r))
  for (const s of sheets) { s.classList.add('up'); s.offsetTop; await breathe() }
  root.classList.remove('hold')
  $('.loader').style.animation = 'none'
  measure()
  // Hero intro: mark fades, a curved mint wave sweeps up, headline rises
  const dark = $('.l-dark'), mint = $('.l-mint'), p = { a: 0, b: 0 }
  const draw = () => {
    const y1 = 108 - p.a * 130, y2 = 108 - p.b * 130
    const c1 = 22 * Math.sin(Math.PI * p.a), c2 = 22 * Math.sin(Math.PI * p.b)
    dark.setAttribute('d', `M0 -40H100V${y1}Q50 ${y1 + c1} 0 ${y1}Z`)
    mint.setAttribute('d', `M0 ${y1}Q50 ${y1 + c1} 100 ${y1}V${y2}Q50 ${y2 + c2} 0 ${y2}Z`)
  }
  draw()
  lenis.stop()
  const mk = $('.loader .mark')
  gsap.set('.h-in', { yPercent: 120, y: 0 })
  gsap.set('.hero .label, .hero-sub, .hero-cta, .orbit li p', { autoAlpha: 0, y: 18 })
  gsap.set(head, { autoAlpha: 0 })
  root.classList.remove('boot')
  const intro = gsap.timeline({ paused: true, onComplete: swapWords })
    .to(mk, { opacity: 0, scale: 0.8, duration: quick ? 0 : 0.3, ease: 'power2.in' }, quick ? 0 : 0.25)
    .add(() => { covered = false })
    .to(p, { a: 1, duration: 1.05, ease: 'power2.inOut', onUpdate: draw }, '>')
    .to(p, { b: 1, duration: 1.05, ease: 'power2.inOut' }, '<.14')
    .to('.h-in', { yPercent: 0, duration: 1, ease: 'power4.out', stagger: 0.09 }, '<.45')
    .add(() => { $('.loader').remove(); lenis.start() }, '<.6')
    .to(head, { autoAlpha: 1, duration: 0.5, clearProps: 'opacity,visibility' }, '<')
    .to('.hero .label, .hero-sub, .hero-cta, .orbit li p', { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.09, ease: 'power3.out' }, '<')

  function swapWords() {
    const box = $('.swap')
    if (!box) return
    const words = ['software', 'AI agents', 'websites', 'apps']
    let i = 0
    const next = () => {
      if (document.hidden) return gsap.delayedCall(1, next)
      const a = $('b', box), b = document.createElement('b')
      b.textContent = words[i = (i + 1) % words.length]
      const w0 = box.offsetWidth
      box.append(b)
      const w1 = b.offsetWidth
      gsap.timeline({ onComplete: () => { a.remove(); gsap.set(box, { clearProps: 'width' }); gsap.delayedCall(2.2, next) } })
        .fromTo(box, { width: w0 }, { width: w1, duration: 0.75, ease: 'power3.inOut' })
        .to(a, { yPercent: -115, rotation: -3, duration: 0.75, ease: 'power3.inOut' }, 0)
        .fromTo(b, { yPercent: 115, rotation: 3 }, { yPercent: 0, rotation: 0, duration: 0.75, ease: 'power3.inOut' }, 0)
    }
    gsap.delayedCall(1.4, next)
  }

  await breathe()
  // Stacked sheets: each section slides over a slower, darkening one
  sheets.forEach((s, i) => {
    s.style.zIndex = i + 1
    if (i === sheets.length - 1) return
    gsap.to(s, { y: () => innerHeight * 0.24, '--shade': 0.45, ease: 'none', scrollTrigger: { trigger: sheets[i + 1], start: 'clamp(top bottom)', end: 'top top', scrub: true, invalidateOnRefresh: true, onToggle: t => s.classList.toggle('moving', t.isActive) } })
  })

  await breathe()
  // Headlines rise out of their line, letter by letter
  // Split only when a headline is a screen away: doing all of them up front froze slower phones
  $$('.split-t').forEach(el => near(el, () => {
    let chars = [], shown = false
    const split = SplitText.create(el, {
      type: 'lines,words,chars', mask: 'lines', linesClass: 'ln', autoSplit: true,
      onSplit: s => { chars = s.chars; if (!shown) gsap.set(chars, { yPercent: 135 }) },
    })
    new IntersectionObserver((es, io) => {
      if (!es.some(e => e.isIntersecting)) return
      io.disconnect(); shown = true
      gsap.to(chars, { yPercent: 0, duration: 0.85, ease: 'power4.out', stagger: 0.016, onComplete: () => split.revert() }) // back to plain text, cheaper to scroll
    }, { rootMargin: '0px 0px -14% 0px' }).observe(el)
  }))
  $$('.fade').forEach(el => gsap.from(el, { autoAlpha: 0, y: 24, duration: 0.9, ease: 'power3.out', clearProps: 'transform,opacity,visibility', scrollTrigger: { trigger: el, start: 'top 90%', once: true } }))

  await breathe()
  // Text that fills in as you scroll
  const has = (s, fn) => $(s) && fn()
  has('.statement', () => {
  const st = SplitText.create('.statement', { type: 'words', aria: 'none' })
  gsap.fromTo(st.words, { opacity: 0.13 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '.statement', start: 'top 82%', end: 'bottom 52%', scrub: 0.4 } })
  })
  has('.build', () => gsap.fromTo('.build span', { opacity: 0.2 }, { opacity: 1, stagger: 0.15, duration: 0.2, ease: 'none', scrollTrigger: { trigger: '.build', start: 'top 78%', end: 'bottom 50%', scrub: 0.4 } }))

  await breathe()
  // Services
  has('.srv', () => gsap.from('.srv h3', { opacity: 0, x: -30, duration: 0.8, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: '.srv', start: 'top 85%', once: true } }))
  if (fine && $('.srv')) {
    const peek = $('.peek'), list = $('.srv'), imgs = $$('img', peek)
    // Keep it on <body>: a transformed section would break position: fixed
    document.body.append(peek)
    peek.style.zIndex = 50
    gsap.set(peek, { xPercent: -50, yPercent: -50, scale: 0.7 })
    const px = gsap.quickTo(peek, 'x', { duration: 0.6, ease: 'power3' }), py = gsap.quickTo(peek, 'y', { duration: 0.6, ease: 'power3' })
    near(list, () => imgs.forEach(m => { m.loading = 'eager' }))
    let shown = false
    const show = on => { if (on !== shown) { shown = on; if (on && !+gsap.getProperty(peek, 'opacity')) { px(mouse.x, mouse.x); py(mouse.y, mouse.y) } gsap.to(peek, { autoAlpha: on ? 1 : 0, scale: on ? 1 : 0.7, duration: 0.45, ease: 'power3.out', overwrite: 'auto' }) } }
    list.addEventListener('pointermove', e => { px(e.clientX); py(e.clientY) })
    $$('li', list).forEach((li, i) => li.addEventListener('pointerenter', () => { imgs.forEach((m, k) => m.classList.toggle('on', k === i)); show(true) }))
    list.addEventListener('pointerleave', () => show(false))
    ScrollTrigger.create({ trigger: list, start: 'top bottom', end: 'bottom 35%', onLeave: () => show(false) })
  }

  await breathe()
  // Work
  $$('.card').forEach((c, i) => {
    // The picture grows to full size as it scrolls in, anchored to its caption
    gsap.fromTo($('.pic', c), { scale: 0.6 }, { scale: 1, ease: 'none', transformOrigin: i % 2 ? '100% 100%' : '0% 100%', scrollTrigger: { trigger: c, start: 'top bottom', end: 'center 55%', scrub: 0.4 } })
    gsap.fromTo($('img', c), { yPercent: -13 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'bottom top', scrub: true } })
  })

  $$('.shot').forEach(s => gsap.fromTo($('img', s), { yPercent: -10 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: s, start: 'top bottom', end: 'bottom top', scrub: true } }))

  await breathe()
  // Process
  has('.steps', () => {
  const tl = gsap.timeline({ scrollTrigger: { trigger: '.steps', start: 'top 80%', end: 'top 38%', scrub: 0.5 } })
  tl.fromTo('.line b', { scaleX: 0 }, { scaleX: 1, duration: 5, ease: 'none' })
  $$('.steps li').forEach((li, i) => tl.fromTo(li, { opacity: 0.2 }, { opacity: 1, duration: 0.8 }, i))
  })
  await breathe()
  // Ways to work together: cards grow to full size as they scroll in, like the pictures in Selected work
  // Positions come from the grid, because a card's own box changes while it grows
  $$('.ways:not(.plain) > *').forEach((c, i) => {
    const g = c.parentNode, at = k => c.offsetTop - g.offsetTop + c.offsetHeight * k
    gsap.fromTo(c, { scale: 0.6 }, { scale: 1, ease: 'none', transformOrigin: () => innerWidth > 900 ? (i % 2 ? '100% 100%' : '0% 100%') : '50% 100%', scrollTrigger: { trigger: g, start: () => `top+=${at(0)} bottom`, end: () => `top+=${at(0.5)} 55%`, scrub: 0.4, invalidateOnRefresh: true } })
  })
  await breathe()
  for (const g of ['.ways.plain', '.people', '.feats', '.info']) has(g, () => gsap.from(`${g} > *`, { autoAlpha: 0, y: 50, clearProps: 'all', duration: 0.9, stagger: 0.14, ease: 'power3.out', scrollTrigger: { trigger: g, start: 'top 84%', once: true } }))
  has('.trio', () => gsap.from('.trio article', { autoAlpha: 0, y: 60, duration: 1, stagger: 0.16, ease: 'power3.out', scrollTrigger: { trigger: '.trio', start: 'top 82%', once: true } }))
  $$('.draw').forEach(d => { const l = d.getTotalLength(); gsap.fromTo(d, { strokeDasharray: l, strokeDashoffset: l }, { strokeDashoffset: 0, duration: 2, ease: 'power2.inOut', scrollTrigger: { trigger: '.trio', start: 'top 60%', once: true } }) })

  await breathe()
  // Oversized lines slide past each other
  has('.big', () => {
  const [b1, b2] = $$('.big > span'), slide = { trigger: '.big', start: 'top bottom', end: 'bottom 5%', scrub: 0.5, invalidateOnRefresh: true }
  gsap.fromTo(b1, { x: () => innerWidth * 0.75 }, { x: () => innerWidth * 0.03, ease: 'none', scrollTrigger: { ...slide } })
  gsap.fromTo(b2, { x: () => -b2.offsetWidth * 0.7 }, { x: () => innerWidth * 0.97 - b2.offsetWidth, ease: 'none', scrollTrigger: { ...slide } })
  })

  has('.ind', () => gsap.from('.ind li', { autoAlpha: 0, duration: 0.7, stagger: 0.07, scrollTrigger: { trigger: '.ind', start: 'top 84%', once: true } }))
  has('form', () => gsap.from('form', { y: 90, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: 'form', start: 'top 95%', once: true } }))

  await breathe()
  // Footer wordmark
  if (fine) near($('.word'), loadDrag)
  const letters = $$('.word span')
  gsap.from(letters, { yPercent: 110, opacity: 0, duration: 1.1, stagger: 0.05, ease: 'power4.out', onComplete: armLetters, scrollTrigger: { trigger: '.word', start: 'top 92%', once: true } })
  await breathe()
  ScrollTrigger.sort()
  ScrollTrigger.refresh()
  // The page was short while loading, so go to the saved or linked position ourselves
  const target = location.hash.length > 1 && document.getElementById(location.hash.slice(1))
  const back = performance.getEntriesByType('navigation')[0]?.type !== 'navigate' && +sessionStorage.getItem('y' + location.pathname)
  lenis.resize()
  if (back || target) glide(back || topOf(target), true)
  requestAnimationFrame(() => intro.play())
})
// Armed only once the letters have landed: bounds are measured on creation and would shift letters still rising
async function armLetters() {
  if (fine) (await loadDrag()).create('.word span', { type: 'x,y', inertia: !calm, bounds: '.foot', edgeResistance: 0.7, cursor: 'grab', activeCursor: 'grabbing' })
}
if (calm) near($('.word'), armLetters)
$$('.word span').forEach(l => { l.addEventListener('pointerenter', () => l.classList.add('pop')); l.addEventListener('animationend', () => l.classList.remove('pop')) })
$$('.word span').forEach(l => l.addEventListener('dblclick', () => gsap.to(l, { x: 0, y: 0, duration: calm ? 0 : 0.9, ease: 'elastic.out(1,.6)' })))
