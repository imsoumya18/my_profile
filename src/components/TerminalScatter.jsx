import { useEffect, useRef } from 'react'

// Scattered background "doodles" for the terminal page — the zsh/passport
// counterpart of the hand-drawn scatter on the main page. Each item sits at a
// fixed spot down the page, drifts with its own parallax speed, and floats.

export const HOME_SCATTER = [
  // [kind, content, topPct, leftPct, rotate, parallax, size]
  ['glyph', '>_', 3, 93, -8, 0.10, 34],
  ['stamp', ['ADMITTED', 'QUALCOMM', '2025 · HYD'], 9, 89, 12, 0.18, 0],
  ['glyph', '{ }', 14, 3, 6, 0.14, 30],
  ['glyph', '∇L(θ)', 18, 93, -4, 0.22, 18],
  ['mrz', 'P<INDBISWAS<<SOUMYADEEP<<<<<<<<<<<<<<<<', 22, 98.6, 0, 0.06, 0],
  ['glyph', '&&', 27, 4, -10, 0.2, 26],
  ['stamp', ['ADMITTED', 'MOURI TECH', '2024 · BLR'], 31, 2, -14, 0.16, 1],
  ['cursor', '', 36, 94, 0, 0.12, 0],
  ['glyph', 'σ(x)', 40, 3, 8, 0.24, 20],
  ['glyph', '</>', 45, 93, 10, 0.15, 28],
  ['glyph', '[ ok ]', 50, 2.5, -6, 0.1, 15],
  ['stamp', ['ADMITTED', 'EBIW', '2024 · CCU'], 54, 90, 9, 0.2, 1],
  ['glyph', '⌘K', 59, 4, 12, 0.18, 22],
  ['glyph', '^C', 63, 94, -12, 0.14, 24],
  ['mrz', 'IMSOUMYA18<7IND<MLE<QUALCOMM<<<<<<<<<<<<', 66, 0.5, 0, 0.06, 0],
  ['stamp', ['ADMITTED', 'UNIFY AI', '2023 · REMOTE'], 71, 3, 10, 0.18, 0],
  ['glyph', 'λ', 76, 93, 0, 0.22, 34],
  ['glyph', 'exit 0', 81, 3, -8, 0.12, 15],
  ['stamp', ['GRADUATED', 'IIEST', '2019 — 2023'], 86, 90, -10, 0.16, 1],
  ['glyph', '~/', 92, 5, 6, 0.2, 26],
]

export default function TerminalScatter({ items }) {
  const list = items || HOME_SCATTER
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => el.style.setProperty('--sy', String(window.scrollY)))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', onScroll) }
  }, [])

  return (
    <div ref={ref} className="ts-layer" aria-hidden>
      {list.map(([kind, content, top, left, rot, speed, size], i) => (
        <div
          key={i}
          className="ts-item"
          style={{ top: `${top}%`, left: `${left}%`, '--p': speed, '--r': `${rot}deg` }}
        >
          <div className="ts-float" style={{ animationDelay: `${-i * 1.3}s`, animationDuration: `${7 + (i % 4)}s` }}>
            {kind === 'glyph' && <span className="ts-glyph" style={{ fontSize: size }}>{content}</span>}
            {kind === 'cursor' && <span className="ts-cursor" />}
            {kind === 'mrz' && <span className="ts-mrz">{content}</span>}
            {kind === 'stamp' && (
              <span className={`ts-stamp ${size ? 'ts-stamp-rect' : ''}`}>
                <b>{content[0]}</b><strong>{content[1]}</strong><b>{content[2]}</b>
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

export const SCATTER_CSS = `
.ts-layer{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:0;--sy:0}
.ts-item{position:absolute;transform:translate3d(0,calc(var(--sy) * var(--p) * -1px),0) rotate(var(--r));will-change:transform}
.ts-float{animation:tsf 8s ease-in-out infinite}
@keyframes tsf{0%,100%{translate:0 0}50%{translate:0 -10px}}
.ts-glyph{font-family:var(--mono);font-weight:600;color:var(--accent);opacity:.28;white-space:nowrap;letter-spacing:-.02em}
.ts-cursor{display:block;width:16px;height:28px;background:var(--accent);opacity:.35;animation:zb 1.1s steps(1) infinite}
.ts-mrz{display:block;writing-mode:vertical-rl;font-family:var(--mono);font-size:12px;letter-spacing:.32em;color:var(--muted);opacity:.3;white-space:nowrap}
.ts-stamp{display:flex;flex-direction:column;align-items:center;justify-content:center;width:104px;height:104px;border-radius:50%;
  border:2px solid var(--stamp,#2f81f7);outline:1px solid var(--stamp,#2f81f7);outline-offset:-7px;color:var(--stamp,#2f81f7);
  font-family:var(--mono);text-align:center;opacity:.3;line-height:1.25;
  mask-image:radial-gradient(circle at 35% 40%,#000 50%,rgba(0,0,0,.45) 80%)}
.ts-stamp-rect{border-radius:10px;width:118px;height:80px}
.ts-stamp b{font-size:7.5px;letter-spacing:.24em;font-weight:500}
.ts-stamp strong{font-size:12px;letter-spacing:.04em;margin:2px 4px;font-weight:700}
.z-root:not(.z-dark) .ts-stamp{--stamp:#0969da}
.z-root:not(.z-dark) .ts-glyph{opacity:.22}
@media (max-width:1100px){.ts-layer{display:none}}
@media (prefers-reduced-motion:reduce){.ts-float,.ts-cursor{animation:none}}
`
