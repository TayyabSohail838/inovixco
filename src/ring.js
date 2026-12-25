// "In short": cards are dealt around a small ring while a counter climbs, then the ring opens around the
// viewer and scrolling turns it from project to project. One pose function, plain CSS transforms.
const N = 16, STEP = Math.PI * 2 / N, P = 0.65 // P: eye distance, as a share of the ring's radius
// Scroll positions, in screen heights: dealing ends, ring is open, first project, scroll per project
const DEAL = 0.8, OPEN = 1.4, FIRST = 1.45, EACH = 0.42, LEAD = 0.45
const clamp = x => Math.min(1, Math.max(0, x)), ease = x => { x = clamp(x); return x * x * x * (x * (6 * x - 15) + 10) }
const DEG = 180 / Math.PI, lerp = (a, b, k) => a + (b - a) * k

export default function ring(sec, glide) {
  const $ = s => sec.querySelector(s), stage = $('.stage'), box = $('.ring'), items = [...sec.querySelectorAll('.ba li')], n = items.length
  const cards = Array.from({ length: N }, (_, i) => {
    const m = document.createElement('img')
    m.src = `/img/${items[i % n].dataset.img}-800.webp`; m.alt = ''; m.decoding = 'async'; m.draggable = false
    m.onclick = () => go(i % n)
    box.append(m)
    return m
  })
  const cols = [100, 10, 1].map(place => { const s = document.createElement('span'), b = document.createElement('b'); b.textContent = '01234567890'.split('').join('\n'); s.append(b); $('.cnt').prepend(s); return { b, place } }).reverse()
  cols.forEach(c => $('.cnt').prepend(c.b.parentNode))
  let W, H, R, wide, mid, now = null, shown = -1
  const size = () => {
    W = stage.clientWidth; H = stage.clientHeight; wide = W > 900
    let w = Math.min(W * (wide ? 0.24 : 0.6), H * (H < 520 ? 0.42 : 0.44)) // width of the front card on screen
    // Keep clear of the text below, whatever height it needs; side cards are a little taller than the front one
    const room = $('.base').offsetTop - 14, tall = W > 600 ? 0.62 : 0.5
    w = Math.min(w, (room - 16) / 0.8 / (tall + 0.5))
    mid = Math.min(H * (wide ? 0.39 : W > 600 && H > 520 ? 0.42 : 0.36), room - w * 0.8 * tall)
    R = w / 0.283
    cards.forEach(c => { c.style.width = R * 0.36 + 'px'; c.style.height = R * 0.288 + 'px'; c.style.margin = `${-R * 0.144}px 0 0 ${-R * 0.18}px` })
    now = null
  }
  const go = i => glide(sec.offsetTop + (FIRST + (i + 0.2) * EACH - LEAD) * H)
  const pose = u => {
    const open = ease((u - DEAL) / (OPEN - DEAL)), deal = clamp(u / DEAL)
    const f = Math.min(n - 1, Math.max(0, (u - FIRST) / EACH)), i = Math.floor(f), turn = i + ease((f - i - 0.45) / 0.55)
    const pop = ease((open - 0.6) / 0.4) // the front card only steps forward once the ring has opened, so the gaps stay even until then
    const spin = turn - (1 - open) * 3 + (1 - deal) * 1.5
    const far = lerp(3.5, 0.05, open), tilt = lerp(-0.5, 0, open), roll = lerp(-0.2, 0, open)
    const ct = Math.cos(tilt), st = Math.sin(tilt)
    box.style.translate = `${lerp(wide ? W * 0.2 : 0, 0, open)}px ${lerp(wide ? H * 0.5 : H * 0.6, mid, open)}px`
    cards.forEach((c, k) => {
      let o = (((k - spin) % N) + N) % N; if (o > N / 2) o -= N
      const t = ease(deal * (N + 3) / 3 - (((k + 10) % N) / 3)) // one card after another
      const front = pop * Math.max(0, 1 - Math.abs(o)) ** 0.8
      const a = (o + pop * 0.2 * Math.tanh(o * 2.2) * (1 - Math.abs(o) * 2 / N) - (1 - t) * 1.4) * STEP
      const r = 1 - 0.1 * front, x = r * Math.sin(a), z = -r * Math.cos(a), dz = z * ct, depth = far - dz
      // Which side faces the eye: turn the picture over at the edge, so it never reads backwards
      const back = ct * Math.cos(a) * depth - st * Math.cos(a) * z * st + Math.sin(a) * x < 0
      const near = clamp((depth - 0.2) / 0.3), s = (1 + 0.15 * front) * lerp(0.5, 1, t)
      const alpha = t * near
      c.style.visibility = alpha < 0.01 ? 'hidden' : 'visible'
      if (alpha < 0.01) return
      c.style.opacity = alpha
      c.style.zIndex = Math.round(1000 - depth * 100)
      c.style.filter = `brightness(${lerp(back ? 0.7 : 1, 0.5 + 0.5 * front, open).toFixed(3)})`
      const m = new DOMMatrix(); m.m34 = -1 / (R * P)
      m.translateSelf(0, 0, R * (P - far)).rotateSelf(0, 0, roll * DEG).rotateSelf(tilt * DEG, 0, 0).rotateSelf(0, -a * DEG, 0).translateSelf(0, 0, -R * r).scaleSelf(back ? -s : s, s)
      // Only the flat picture is needed: drop depth and divide through, so every browser paints it the same
      const w = m.m44
      c.style.transform = `matrix3d(${[m.m11, m.m12, 0, m.m14, m.m21, m.m22, 0, m.m24].map(q => (q / w).toFixed(7))},0,0,1,0,${(m.m41 / w).toFixed(3)},${(m.m42 / w).toFixed(3)},0,1)`
    })
    // Rolling counter: a wheel only turns while the one after it passes nine
    const v = Math.min(100, deal * 100)
    cols.forEach(({ b, place }) => { const q = v / place, d = Math.floor(q), m = clamp((q - d) * place - (place - 1)); b.style.translate = `0 ${-((d % 10) + (place === 1 ? q - d : m)) * 100 / 11}%` })
    stage.style.setProperty('--intro', 1 - clamp((u - DEAL) / 0.22))
    stage.style.setProperty('--open', clamp((u - OPEN + 0.12) / 0.12))
    const at = u > OPEN - 0.05 ? Math.round(turn) : -1
    if (at !== shown) {
      shown = at
      items.forEach((l, k) => { l.classList.toggle('on', k === at); l.inert = k !== at })
      stage.classList.toggle('ready', at >= 0)
      $('.count').textContent = `0${Math.max(0, at) + 1} / 0${n}`
      $('.prog b').style.transform = `scaleX(${(Math.max(0, at) + 1) / n})`
    }
  }
  size()
  const ro = new ResizeObserver(size); ro.observe(stage); ro.observe($('.base'))
  $('.prev').onclick = () => go(Math.max(0, shown - 1))
  $('.next').onclick = () => go(Math.min(n - 1, shown + 1))
  return ms => {
    const u = LEAD - sec.getBoundingClientRect().top / H
    const next = now === null ? u : now + (u - now) * (1 - Math.exp(-ms / 70))
    if (now !== null && Math.abs(next - now) < 1e-5) return
    now = next; pose(now)
  }
}
