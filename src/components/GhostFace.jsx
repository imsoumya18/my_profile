import { useEffect, useRef } from 'react'
import ghost from '../assets/images/ghost-face.png'
import ghostDark from '../assets/images/ghost-face-dark.png'

// Passport-style "ghost image": the portrait rendered as rows of micro-text.
// Text density follows the photo (alpha map), and each row slowly drifts,
// alternating direction, so the characters flow through the face.

export default function GhostFace({ text, color, width = 150, className }) {
  const ref = useRef(null)
  const colorRef = useRef(color)
  colorRef.current = color

  useEffect(() => {
    const cv = ref.current
    const ctx = cv.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf, mask, maskDark, W, H, visible = true
    const FONT = 3.6, ROW = 3.8
    const line = (text.toUpperCase().replace(/\s+/g, '') + '·').repeat(40)

    const img = new Image()
    img.onload = () => {
      // Draw at the real on-screen size so the micro-text stays crisp.
      W = Math.round(cv.parentElement?.clientWidth || width); H = Math.round(W * img.height / img.width)
      cv.width = W * dpr; cv.height = H * dpr
      cv.style.width = `${W}px`; cv.style.height = `${H}px`
      mask = img
      draw(0)
      if (!reduce) loop()
    }
    img.src = ghost
    // Positive map for dark paper (dense where the photo is light); picked when
    // the --ghost-invert CSS variable is 1, so the face never reads as a negative.
    const imgDark = new Image()
    imgDark.onload = () => { maskDark = imgDark }
    imgDark.src = ghostDark

    const draw = (t) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.globalCompositeOperation = 'source-over'
      ctx.clearRect(0, 0, W, H)
      // Colour: explicit prop, else the --ghost CSS variable, else --accent.
      const cs = getComputedStyle(cv)
      ctx.fillStyle = colorRef.current || cs.getPropertyValue('--ghost').trim() || cs.getPropertyValue('--accent').trim() || '#3fb950'
      ctx.font = `600 ${FONT}px 'Geist Mono', ui-monospace, monospace`
      ctx.textBaseline = 'top'
      const charW = ctx.measureText('M').width
      const period = charW * (text.replace(/\s+/g, '').length + 1)
      for (let r = 0, y = 0; y < H; r++, y += ROW) {
        const dir = r % 2 ? 1 : -1
        const speed = 4 + (r % 3)
        const off = ((t * speed * dir + r * 7.3) % period + period) % period
        ctx.fillText(line, -off, y)
      }
      ctx.globalCompositeOperation = 'destination-in'
      const inv = cs.getPropertyValue('--ghost-invert').trim() === '1'
      ctx.drawImage(inv && maskDark ? maskDark : mask, 0, 0, W, H)
    }

    const t0 = performance.now()
    const loop = () => {
      raf = requestAnimationFrame(loop)
      if (visible) draw((performance.now() - t0) / 1000)
    }
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
    io.observe(cv)
    return () => { cancelAnimationFrame(raf); io.disconnect() }
  }, [text, width])

  return <canvas ref={ref} className={className} aria-hidden />
}
