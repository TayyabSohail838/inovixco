// Small moving dot drawings for the industry boxes.
// Each scene is painted on a 40 x 26 pixel canvas, and every pixel becomes one dot: more cover, bigger dot.
const W = 40, H = 26, TAU = Math.PI * 2
const INK = '#f00', MINT = '#0f0'

const line = (c, pts, w = 1.4, col = INK) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach(([x, y]) => c.lineTo(x, y)); c.stroke() }
const shape = (c, pts, col = INK) => { c.fillStyle = col; c.beginPath(); pts.forEach(([x, y]) => c.lineTo(x, y)); c.fill() }
const disc = (c, x, y, r, col = INK) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill() }
const cut = (c, fn) => { c.globalCompositeOperation = 'destination-out'; fn(); c.globalCompositeOperation = 'source-over' }
const smooth = x => x * x * (3 - 2 * x)

const scenes = {
  // Current runs through a lightning bolt
  energy(c, t) {
    for (const [amp, sp, al] of [[7, 2.2, 1], [4.5, -1.6, 0.45]]) {
      c.globalAlpha = al
      line(c, Array.from({ length: 81 }, (_, i) => { const x = i / 2; return [x, 13 + Math.sin(x * 0.42 - t * sp) * amp * Math.sin(Math.PI * x / W)] }), 1.3)
    }
    c.globalAlpha = 1
    const bolt = [[23, 1], [12.5, 14.5], [19, 14.5], [16.5, 25], [27.5, 10.5], [20.8, 10.5]]
    cut(c, () => { shape(c, bolt); line(c, [...bolt, bolt[0], bolt[1]], 3.4) })
    shape(c, bolt, MINT)
  },
  // A mint thread weaves over and under, row by row
  textiles(c, t) {
    const rows = 6, at = (t * 1.1) % (rows + 2.5)
    for (let i = 0; i < 9; i++) line(c, [[4 + i * 4, 0], [4 + i * 4, H]], 1.7)
    for (let r = 0; r < rows; r++) {
      const p = Math.min(1, Math.max(0, at - r))
      if (!p) break
      const y = 3 + r * 4, left = r % 2 === 0, x0 = left ? 1 : 39, x1 = left ? 1 + 38 * p : 39 - 38 * p
      for (let i = 0; i < 9; i++) if ((i + r) % 2) { const x = 4 + i * 4; if (left ? x < x1 : x > x1) cut(c, () => { c.fillRect(x - 1.6, y - 1.7, 3.2, 3.4) }) }
      line(c, [[x0, y], [x1, y]], 1.9, MINT)
      for (let i = 0; i < 9; i++) if (!((i + r) % 2)) { const x = 4 + i * 4; cut(c, () => c.fillRect(x - 1.7, y - 1.2, 3.4, 2.4)); line(c, [[x, y - 2], [x, y + 2]], 1.7) }
      if (p < 1) disc(c, x1, y, 1.7, MINT)
    }
  },
  // An open book with a page turning
  education(c, t) {
    const page = (s, lift = 0) => { c.beginPath(); c.moveTo(20, 6); c.quadraticCurveTo(20 + s * 8, 1.5 - lift, 20 + s * 17, 4.5 - lift); c.lineTo(20 + s * 17, 20.5 - lift); c.quadraticCurveTo(20 + s * 8, 17.5 - lift, 20, 22.5); c.closePath() }
    c.strokeStyle = INK; c.lineWidth = 1.5
    for (const s of [-1, 1]) {
      page(s); c.stroke()
      for (let i = 0; i < 3; i++) { c.globalAlpha = 0.5; line(c, [[20 + s * 4, 8.7 + i * 3.7], [20 + s * 13.5, 7.6 + i * 3.7]], 1.1) }
      c.globalAlpha = 1
    }
    const k = smooth(Math.min(1, (t * 0.45) % 1.35)), s = Math.cos(k * Math.PI)
    if (k < 1) { page(s, Math.sin(k * Math.PI) * 3.5); cut(c, () => c.fill()); c.fillStyle = MINT; c.globalAlpha = 0.8; c.fill(); c.globalAlpha = 1 }
    line(c, [[20, 6], [20, 22.5]], 1.4)
  },
  // A beating heart with a pulse line running across it
  healthcare(c, t) {
    const b = (t * 1.05) % 1, beat = Math.exp(-b * 9) + 0.6 * Math.exp(-Math.abs(b - 0.24) * 16)
    const heart = k => { c.save(); c.translate(20, 13.5); c.scale(k, k); c.beginPath(); c.moveTo(0, 11); c.bezierCurveTo(-17, 0, -12, -12.5, -5.5, -11); c.bezierCurveTo(-2.4, -10.4, -0.8, -8.6, 0, -6.8); c.bezierCurveTo(0.8, -8.6, 2.4, -10.4, 5.5, -11); c.bezierCurveTo(12, -12.5, 17, 0, 0, 11); c.closePath(); c.restore() }
    heart(0.94 + beat * 0.12); c.fillStyle = MINT; c.fill()
    const pts = [[0, 13], [11, 13], [13.5, 10], [15.5, 13], [17, 13], [19.5, 5.5], [22.5, 19], [24.6, 13], [40, 13]]
    cut(c, () => line(c, pts, 3.6))
    const x = b * 52 - 4
    c.globalAlpha = 0.45; line(c, pts, 1.3); c.globalAlpha = 1
    c.save(); c.beginPath(); c.rect(x - 14, 0, 14, H); c.clip(); line(c, pts, 1.9); c.restore()
  },
  // Things drop into a shopping bag
  retail(c, t) {
    const p = (t * 0.6) % 1, side = Math.floor(t * 0.6) % 3, y = -4 + p * p * 26, x = [20, 17, 23][side]
    const hit = p > 0.62 ? Math.exp(-(p - 0.62) * 14) : 0
    if (side === 1) disc(c, x, y, 3, MINT)
    else if (side === 2) shape(c, [[x, y - 3.4], [x + 3.6, y + 2.8], [x - 3.6, y + 2.8]], MINT)
    else { c.fillStyle = MINT; c.fillRect(x - 2.8, y - 2.8, 5.6, 5.6) }
    const top = 11 + hit, bag = [[9.5 - hit, top], [30.5 + hit, top], [32, 25.2], [8, 25.2]]
    cut(c, () => shape(c, bag)); shape(c, bag)
    c.strokeStyle = INK; c.lineWidth = 1.4; c.beginPath(); c.arc(20, top, 6.6, Math.PI, 0); c.stroke()
    cut(c, () => { c.lineWidth = 1.5; c.beginPath(); c.arc(20, top + 3.4, 4.6, 0.1, Math.PI - 0.1); c.stroke() })
  },
  // A reception bell being rung
  hospitality(c, t) {
    const b = (t * 0.55) % 1, tap = b < 0.12 ? Math.sin(b / 0.12 * Math.PI) : 0, ring = Math.max(0, b - 0.06)
    const shake = Math.sin(ring * 70) * Math.exp(-ring * 9) * 0.7
    c.save(); c.translate(shake, 0)
    c.fillStyle = INK; c.beginPath(); c.arc(20, 21, 11, Math.PI, 0); c.fill()
    cut(c, () => { c.lineWidth = 1.2; c.beginPath(); c.arc(20, 21, 8, Math.PI * 1.12, Math.PI * 1.42); c.stroke() })
    c.fillRect(19, 7.6 + tap, 2, 3); c.fillRect(17, 6 + tap, 6, 2)
    c.restore()
    c.fillStyle = INK; c.fillRect(6, 22.6, 28, 2.4)
    c.strokeStyle = MINT; c.lineWidth = 1.8
    for (let i = 0; i < 2; i++) {
      const r = 14 + i * 4, a = Math.min(1, Math.max(0, ring * 9 - i * 0.8)) * Math.max(0, 1 - ring * 1.15)
      c.globalAlpha = a
      for (const m of [-1, 1]) { c.beginPath(); const mid = -Math.PI / 2 + m * 0.85; c.arc(20, 21, r, mid - 0.32, mid + 0.32); c.stroke() }
    }
    c.globalAlpha = 1
  },
  // Traffic passing on a road
  transport(c, t) {
    const wrap = (x, n) => ((x % n) + n) % n
    const wheels = (x, y, a, b) => [a, b].forEach(k => { cut(c, () => disc(c, x + k, y, 2.7)); disc(c, x + k, y, 1.9) })
    const car = x => { shape(c, [[x, 20], [x, 15.5], [x + 3.5, 14.6], [x + 6.5, 10.5], [x + 13, 10.5], [x + 16.5, 14.6], [x + 20, 15.8], [x + 20, 20]], MINT); cut(c, () => { shape(c, [[x + 5.6, 14.4], [x + 7.4, 12], [x + 9.2, 12], [x + 9.2, 14.4]]); shape(c, [[x + 10.6, 14.4], [x + 10.6, 12], [x + 12.4, 12], [x + 14.4, 14.4]]) }); wheels(x, 20.2, 4.6, 15.4) }
    const van = x => { shape(c, [[x, 20], [x, 6], [x + 16, 6], [x + 16, 20]]); shape(c, [[x + 17.2, 20], [x + 17.2, 10], [x + 21.5, 10], [x + 25, 15], [x + 25, 20]]); cut(c, () => shape(c, [[x + 19, 14.6], [x + 19, 11.6], [x + 21, 11.6], [x + 23, 14.6]])); wheels(x, 20.2, 5, 20.4) }
    const at = t * 9 + 32, lap = 70
    van(wrap(at, lap) - 27); car(wrap(at + 36, lap) - 27)
    for (let i = -1; i < 6; i++) line(c, [[wrap(i * 8 - t * 10, 48) - 6, 24.5], [wrap(i * 8 - t * 10, 48) - 1.5, 24.5]], 1)
    // Fade at both ends, so nothing is cut off at the edge
    const fade = c.createLinearGradient(0, 0, W, 0)
    fade.addColorStop(0, '#0000'); fade.addColorStop(0.2, '#000'); fade.addColorStop(0.8, '#000'); fade.addColorStop(1, '#0000')
    c.globalCompositeOperation = 'destination-in'; c.fillStyle = fade; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'
  },
}

const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k))

// li: the box. Returns a frame function taking the milliseconds since the last frame.
export default function sketch(li, still) {
  const scene = scenes[li.dataset.scene], cv = document.createElement('canvas'), ctx = cv.getContext('2d')
  const small = document.createElement('canvas'), sc = small.getContext('2d', { willReadFrequently: true })
  small.width = W; small.height = H; sc.lineCap = sc.lineJoin = 'round'
  cv.setAttribute('aria-hidden', 'true')
  li.prepend(cv)
  let g = 0, time = 1.3, over = 0, hover = false
  const draw = () => {
    if (!g) return
    sc.clearRect(0, 0, W, H); scene(sc, time)
    const px = sc.getImageData(0, 0, W, H).data, ink = new Path2D(), mint = new Path2D()
    for (let j = 0, k = 0; j < H; j++) for (let i = 0; i < W; i++, k += 4) {
      const a = px[k + 3] / 255
      if (a < 0.12) continue
      const p = px[k + 1] > px[k] ? mint : ink, r = g * (0.14 + 0.29 * a), x = (i + 0.5) * g, y = (j + 0.5) * g
      p.moveTo(x + r, y); p.arc(x, y, r, 0, TAU)
    }
    ctx.clearRect(0, 0, W * g, H * g)
    ctx.fillStyle = `rgb(${mix([150, 160, 154], [243, 245, 242], over)})`; ctx.fill(ink)
    ctx.fillStyle = `rgb(${mix([38, 190, 155], [62, 212, 177], over)})`; ctx.fill(mint)
  }
  new ResizeObserver(() => {
    const w = cv.clientWidth, d = Math.min(devicePixelRatio, 2)
    g = w / W; cv.width = Math.round(w * d); cv.height = Math.round(w * H / W * d)
    ctx.setTransform(d, 0, 0, d, 0, 0); draw()
  }).observe(cv)
  li.addEventListener('pointerenter', e => { hover = e.pointerType === 'mouse'; if (still) { over = +hover; draw() } })
  li.addEventListener('pointerleave', () => { hover = false; if (still) { over = 0; draw() } })
  return ms => {
    const dt = Math.min(ms, 60) / 1000
    over += (hover - over) * Math.min(1, dt * 7)
    time += dt * (0.7 + over * 1.3) // livelier under the cursor
    draw()
  }
}
