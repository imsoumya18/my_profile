import { useEffect, useRef } from 'react'

// Background: a layered neural network floating in 3D, drawn on a plain 2D
// canvas (no three.js). It sways slowly about its vertical axis (never far
// enough to stack the layers on top of each other), and every
// couple of seconds a forward pass ripples from the input layer to the
// output — signals travel along the strongest edges and light up the nodes
// they reach. Scrolling turns it a little further and quickens the passes.
// Paused while the tab is hidden; a single still frame for reduced motion.

const LAYERS = [4, 7, 9, 7, 3]
const SPACING = 1.35 // between layers, in model units
const PASS_EVERY = 2.6 // seconds between forward passes
const PASS_SPEED = 1.6 // layers per second

function rng(seed) {
  let s = seed
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
}

function build() {
  const rand = rng(7)
  const nodes = []
  LAYERS.forEach((n, l) => {
    for (let i = 0; i < n; i++) {
      // Each layer is a loose ring-ish column, so turning it reveals depth.
      const a = (i / n) * Math.PI * 2 + rand() * 0.4
      const r = 0.35 + n * 0.09
      nodes.push({
        layer: l,
        x: (l - (LAYERS.length - 1) / 2) * SPACING,
        y: Math.sin(a) * r * 1.35 + (rand() - 0.5) * 0.15,
        z: Math.cos(a) * r * 0.45 + (rand() - 0.5) * 0.15,
        glow: 0,
      })
    }
  })
  const edges = []
  for (let l = 0; l < LAYERS.length - 1; l++) {
    const a = nodes.filter((n) => n.layer === l)
    const b = nodes.filter((n) => n.layer === l + 1)
    a.forEach((na) => b.forEach((nb) => edges.push({ a: na, b: nb, layer: l, w: rand() })))
  }
  return { nodes, edges }
}

export default function NeuralBackground({ dark = true, className }) {
  const ref = useRef(null)
  const darkRef = useRef(dark)
  darkRef.current = dark

  useEffect(() => {
    const cv = ref.current
    const ctx = cv.getContext('2d')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const { nodes, edges } = build()
    let W = 0, H = 0, dpr = 1, raf = 0, last = performance.now(), t = 0, yaw = 0

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = cv.clientWidth; H = cv.clientHeight
      cv.width = W * dpr; cv.height = H * dpr
    }
    resize()
    window.addEventListener('resize', resize)

    const draw = (dt) => {
      t += dt
      const scrollMax = Math.max(1, document.documentElement.scrollHeight - innerHeight)
      const prog = scrollY / scrollMax
      // Slow sway, plus a little extra turn tied to scroll position.
      const targetYaw = Math.sin(t * 0.13) * 0.55 + (prog - 0.5) * 0.7
      yaw += (targetYaw - yaw) * 0.05
      const pitch = 0.22 + Math.sin(t * 0.17) * 0.07
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch)
      const scale = Math.min(W, H * 1.6) * 0.13
      const ox = W * 0.5, oy = H * 0.52

      // Project every node (rotate Y then X, then simple perspective).
      for (const n of nodes) {
        const x1 = n.x * cy + n.z * sy
        const z1 = -n.x * sy + n.z * cy
        const y1 = n.y * cp - z1 * sp
        const z2 = n.y * sp + z1 * cp
        const f = 6 / (6 + z2)
        n.sx = ox + x1 * scale * f
        n.sy = oy + y1 * scale * f
        n.depth = Math.max(0, Math.min(1, (z2 + 3) / 6)) // 0 near, 1 far
        n.f = f
      }

      // Forward pass position, in layers (0 = input). Faster while scrolled.
      const passLen = (LAYERS.length - 1) / PASS_SPEED
      const cycle = PASS_EVERY + passLen
      const phase = (t * (1 + prog * 0.8)) % cycle
      const front = phase / passLen * (LAYERS.length - 1) // > layers-1 means idle

      const isDark = darkRef.current
      const line = isDark ? '120,160,230' : '40,80,150'
      const accent = isDark ? '63,185,80' : '26,127,55'
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H)

      // Edges: faint, fading with depth.
      ctx.lineWidth = 0.8
      for (const e of edges) {
        const d = (e.a.depth + e.b.depth) / 2
        const alpha = (isDark ? 0.13 : 0.11) * (1 - d * 0.5) * (0.35 + e.w * 0.65)
        ctx.strokeStyle = `rgba(${line},${alpha})`
        ctx.beginPath(); ctx.moveTo(e.a.sx, e.a.sy); ctx.lineTo(e.b.sx, e.b.sy); ctx.stroke()
      }

      // Signals: on the strongest edges of the layer the pass is crossing.
      for (const e of edges) {
        if (e.w < 0.55) continue
        const local = front - e.layer
        if (local < 0 || local > 1) continue
        const px = e.a.sx + (e.b.sx - e.a.sx) * local
        const py = e.a.sy + (e.b.sy - e.a.sy) * local
        const a = 0.55 * (1 - ((e.a.depth + e.b.depth) / 2) * 0.5)
        ctx.strokeStyle = `rgba(${accent},${a * 0.35})`
        ctx.lineWidth = 1
        ctx.beginPath(); ctx.moveTo(e.a.sx, e.a.sy); ctx.lineTo(px, py); ctx.stroke()
        ctx.fillStyle = `rgba(${accent},${a})`
        ctx.beginPath(); ctx.arc(px, py, 1.6 * e.a.f, 0, Math.PI * 2); ctx.fill()
      }

      // Nodes: glow when the pass reaches their layer, then decay.
      for (const n of nodes) {
        if (front >= n.layer && front < n.layer + 0.25) n.glow = 1
        n.glow = Math.max(0, n.glow - dt * 1.1)
        const base = (isDark ? 0.32 : 0.28) * (1 - n.depth * 0.5)
        const r = (3 + n.glow * 2) * n.f
        if (n.glow > 0.02) {
          ctx.fillStyle = `rgba(${accent},${0.18 * n.glow})`
          ctx.beginPath(); ctx.arc(n.sx, n.sy, r * 3.2, 0, Math.PI * 2); ctx.fill()
        }
        ctx.fillStyle = n.glow > 0.02 ? `rgba(${accent},${base + n.glow * 0.5})` : `rgba(${line},${base})`
        ctx.beginPath(); ctx.arc(n.sx, n.sy, r, 0, Math.PI * 2); ctx.fill()
      }
    }

    const loop = (now) => {
      raf = requestAnimationFrame(loop)
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      if (!document.hidden) draw(dt)
    }
    if (reduce) draw(0)
    else raf = requestAnimationFrame(loop)

    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize) }
  }, [])

  return <canvas ref={ref} className={className} aria-hidden />
}
