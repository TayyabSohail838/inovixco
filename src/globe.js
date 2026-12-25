import LAND from './land.js'

// The dotted Earth from the first Inovix site, drawn with plain WebGL so no 3D library is needed.
// The globe is the middle half of its square canvas; the rest is room for scattered dots.
const DIST = 4.83, F = 1 / Math.tan(Math.PI / 8), TILT = 0.35, AXIS = 0.41, SPIN = 0.06
const VERT = `
precision highp float;
uniform mat3 uTurn; uniform float uSize, uPush, uWind; uniform vec3 uMouse;
attribute vec3 aPos, aColor, aDir; attribute float aRand;
varying vec3 vColor; varying float vAlpha;
void main() {
  vec3 n = normalize(aPos), away = aPos - uMouse;
  // Dots near the pointer swirl outward
  float dist = length(away), near = exp(-dist * dist / 0.1152) * uPush;
  vec3 tan1 = away - n * dot(away, n); tan1 /= max(length(tan1), 1e-4);
  float twist = 1.4 * (1.0 - clamp(dist / 0.72, 0.0, 1.0));
  vec3 swirl = tan1 * cos(twist) + cross(n, tan1) * sin(twist);
  vec3 p = aPos + normalize(aDir * 1.2 + n * 0.7 + swirl * 0.6) * near * (0.08 + 0.42 * aRand);
  // Fast scrolling loosens the whole globe, and dots trail behind
  float loose = abs(uWind);
  p += normalize(aDir + n) * loose * (0.04 + 0.3 * aRand);
  vec3 v = uTurn * p;
  v.y -= uWind * (0.05 + 0.35 * aRand * aRand);
  float w = ${DIST} - v.z;
  gl_Position = vec4(v.xy * ${F}, 0.0, w);
  gl_PointSize = uSize / w;
  float face = (uTurn * n).z;
  vAlpha = (0.08 + 0.92 * smoothstep(-0.2, 0.8, face)) * (1.0 + min(near, 1.5) * 0.5 + loose * 0.3);
  vColor = aColor;
}`
const FRAG = `
precision mediump float;
varying vec3 vColor; varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  gl_FragColor = vec4(vColor, (1.0 - smoothstep(0.3, 0.5, d)) * vAlpha);
}`

function build() {
  const bin = atob(LAND), out = new Float32Array(68000 * 10), rnd = () => Math.random() - 0.5
  let n = 0
  const isLand = (lat, lon) => {
    const i = Math.min(179, Math.floor(90 - lat)) * 360 + Math.min(359, Math.floor(lon + 180))
    return !!(bin.charCodeAt(i >> 3) & (1 << (i & 7)))
  }
  const sample = (count, land) => {
    const jit = Math.sqrt(4 * Math.PI / count) * 0.35
    for (let i = 0; i < count; i++) {
      // Even spacing over a sphere, with no clumps at the poles
      let y = 1 - i / (count - 1) * 2
      const ring = Math.sqrt(1 - y * y), th = Math.PI * (3 - Math.sqrt(5)) * i
      let x = Math.cos(th) * ring, z = Math.sin(th) * ring
      if (isLand(Math.asin(y) * 180 / Math.PI, Math.atan2(x, z) * 180 / Math.PI) !== land) continue
      x += rnd() * jit; y += rnd() * jit; z += rnd() * jit
      const k = (1 + rnd() * 0.015) / Math.hypot(x, y, z)
      // Site mint to near white on land, deep mint at sea
      const t = 0.55 * (y + 1) / 2 + 0.25 * Math.random()
      const a = Math.random() * 6.283, u = rnd() * 2, s = Math.sqrt(1 - u * u)
      out[n] = x * k; out[n + 1] = y * k; out[n + 2] = z * k
      out[n + 3] = land ? 0.16 + 0.76 * t : 0.07; out[n + 4] = land ? 0.74 + 0.26 * t : 0.42; out[n + 5] = land ? 0.62 + 0.34 * t : 0.34
      out[n + 6] = s * Math.cos(a); out[n + 7] = s * Math.sin(a); out[n + 8] = u; out[n + 9] = Math.random()
      n += 10
    }
  }
  sample(60000, true)
  sample(8000, false)
  return out.subarray(0, n)
}

// Rx(TILT) * Rz(AXIS) * Ry(spin), column by column
function turn(m, spin) {
  const a = Math.cos(TILT), b = Math.sin(TILT), c = Math.cos(AXIS), d = Math.sin(AXIS), e = Math.cos(spin), f = Math.sin(spin)
  m.set([c * e, a * d * e + b * f, b * d * e - a * f, -d, a * c, b * c, c * f, a * d * f - b * e, b * d * f + a * e])
}

/** Draws into cv and returns frame(ms), or null when the browser has no WebGL */
export default function globe(cv, { still, mouse }) {
  const gl = cv.getContext('webgl', { antialias: false, depth: false })
  if (!gl) return null
  const data = build(), m = new Float32Array(9), hit = [0, 0, 1], u = {}
  let spin = -0.95, push = 0, wind = still ? 0 : 1.5, energy = 0, lastY = scrollY, mx = mouse.x, my = mouse.y, dead = false

  const setup = () => {
    const prog = gl.createProgram()
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
      const s = gl.createShader(type)
      gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s)
    }
    gl.linkProgram(prog); gl.useProgram(prog)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
    let at = 0
    for (const [name, n] of [['aPos', 3], ['aColor', 3], ['aDir', 3], ['aRand', 1]]) {
      const l = gl.getAttribLocation(prog, name)
      gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 40, at); at += n * 4
    }
    for (const n of ['uTurn', 'uSize', 'uPush', 'uWind', 'uMouse']) u[n] = gl.getUniformLocation(prog, n)
    gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ONE, gl.ONE)
  }
  const size = () => {
    const d = Math.min(devicePixelRatio, 2), px = Math.round(cv.clientWidth * d)
    if (px && cv.width !== px) cv.width = cv.height = px
    gl.viewport(0, 0, cv.width, cv.height)
  }
  const draw = () => {
    if (dead) return
    turn(m, spin)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniformMatrix3fv(u.uTurn, false, m)
    gl.uniform1f(u.uSize, 8 * cv.height / 600)
    gl.uniform1f(u.uPush, push); gl.uniform1f(u.uWind, wind); gl.uniform3fv(u.uMouse, hit)
    gl.drawArrays(gl.POINTS, 0, data.length / 10)
  }
  setup(); size(); draw()
  new ResizeObserver(() => { size(); draw() }).observe(cv)
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); dead = true })
  cv.addEventListener('webglcontextrestored', () => { dead = false; setup(); size(); draw() })

  return (ms, follow) => {
    const dt = Math.min(Math.max(ms / 1000, 1 / 240), 0.05)
    // Rises fast and settles slowly, like liquid
    const ease = (v, to, up, down) => v + (to - v) * (1 - Math.exp(-dt * (Math.abs(to) > Math.abs(v) ? up : down)))
    spin += dt * SPIN
    wind = ease(wind, Math.max(-0.7, Math.min(0.7, (scrollY - lastY) / dt / 3000)), 10, 3)
    lastY = scrollY
    let to = 0
    if (follow) {
      const r = cv.getBoundingClientRect()
      energy = ease(energy, Math.min(Math.hypot(mouse.x - mx, mouse.y - my) / dt / r.height * 1.5, 1.2), 12, 2)
      mx = mouse.x; my = mouse.y
      // Where the line from the eye through the pointer meets the globe
      const x = ((mx - r.left) / r.width * 2 - 1) / F, y = (1 - (my - r.top) / r.height * 2) / F
      const A = x * x + y * y + 1, disc = DIST * DIST - A * (DIST * DIST - 1)
      if (disc > 0) {
        const t = (DIST - Math.sqrt(disc)) / A, v = [x * t, y * t, DIST - t], k = push < 0.01 ? 1 : 1 - Math.exp(-dt * 10)
        turn(m, spin)
        for (let i = 0; i < 3; i++) hit[i] += (m[i * 3] * v[0] + m[i * 3 + 1] * v[1] + m[i * 3 + 2] * v[2] - hit[i]) * k
        to = 1 + energy
      }
    }
    push = ease(push, to, 6, 2.5)
    draw()
  }
}

// Energy: dots run from each research field into the globe, and out of the other side to where it is used
export function energy(cv, still) {
  const ctx = cv.getContext('2d'), box = cv.parentNode, N = 100
  const dot = document.createElement('canvas'), dc = dot.getContext('2d')
  dot.width = dot.height = 32
  const g = dc.createRadialGradient(16, 16, 0, 16, 16, 16)
  g.addColorStop(0, '#eafff8'); g.addColorStop(0.22, '#3ed4b1'); g.addColorStop(0.4, '#3ed4b13d'); g.addColorStop(1, '#3ed4b100')
  dc.fillStyle = g; dc.fillRect(0, 0, 32, 32)
  let lanes = [], w = 0, h = 0, age = still ? 99 : 0, time = 0
  const bits = Array.from({ length: 6 }, () => Array.from({ length: N }, () => ({ t: Math.random(), v: 0.13 + Math.random() * 0.14, o: (Math.random() + Math.random() - 1) * 13, p: Math.random() * 6.283, s: 3 + Math.random() * 5 })))
  const measure = () => {
    w = cv.clientWidth; h = cv.clientHeight
    if (!w) return
    const d = Math.min(devicePixelRatio, 1.5), at = el => { let x = 0, y = 0, e = el; for (; e && e !== box; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop } return { x, y, w: el.offsetWidth, h: el.offsetHeight } }
    cv.width = w * d; cv.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0)
    const o = at(box.querySelector('.globe')), R = o.w / 2, cx = o.x + R, cy = o.y + R
    lanes = ['from', 'into'].flatMap((c, side) => [...box.querySelectorAll(`li .${c}`)].map((el, i) => {
      const l = at(el), a = (i - 1) * 0.36, gx = cx + (side ? 1 : -1) * R * Math.cos(a) * 0.93, gy = cy + R * Math.sin(a) * 0.93
      return side ? [gx, gy, l.x - 18, l.y + l.h / 2] : [l.x + l.w + 18, l.y + l.h / 2, gx, gy]
    }))
    // Both sides mirror each other: each pair of lines is as long as its wider name allows
    for (let i = 0; i < 3; i++) { const far = Math.min(cx - lanes[i][0], lanes[i + 3][2] - cx); lanes[i][0] = cx - far; lanes[i + 3][2] = cx + far }
  }
  const put = ([x0, y0, x1, y1], t, off, size, alpha) => {
    const u = 1 - t, m = (x0 + x1) / 2, k = 3 * u * t
    const x = u * u * u * x0 + k * m + t * t * t * x1, y = (u * u * u + k * u) * y0 + (t * t * t + k * t) * y1 + off
    ctx.globalAlpha = alpha; ctx.drawImage(dot, x - size, y - size, size * 2, size * 2)
  }
  const draw = dt => {
    if (!w) return
    time += dt; age += dt
    ctx.clearRect(0, 0, w, h); ctx.globalCompositeOperation = 'lighter'
    lanes.forEach((l, i) => {
      const out = i > 2, reach = (age - (out ? 1.5 : 0.2)) * 0.75 // left fills first, then the right
      const ends = t => Math.min(1, t * 7, (1 - t) * 7)
      for (const b of bits[i]) {
        b.t += b.v * dt; if (b.t > 1) b.t -= 1
        if (b.t > reach) continue
        const near = out ? 1 - b.t : b.t // brightest and tightest at the globe
        put(l, b.t, (b.o + Math.sin(b.t * 9 - time * 2 + b.p) * 4) * (1.15 - near * 0.75), b.s * (0.55 + near * 0.5), ends(b.t) * (0.25 + 0.6 * near))
      }
      // A brighter pulse with a tail, passing from the left side to the right one
      const head = ((time * 0.42 + (i % 3) * 0.37) % 2) - (out ? 1 : 0)
      for (let k = 0; k < 22; k++) { const t = head - k * 0.012; if (t > 0 && t < 1 && t < reach) put(l, t, 0, 11 - k * 0.38, ends(t) * (1 - k / 22)) }
    })
  }
  measure(); draw(0)
  new ResizeObserver(() => { measure(); draw(0) }).observe(box)
  return ms => draw(Math.min(ms / 1000, 0.05))
}
