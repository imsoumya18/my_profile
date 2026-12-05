import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import { useProfile } from '../../context/ProfileContext'
import TerminalScatter, { SCATTER_CSS } from '../TerminalScatter'
import { ZSH_CSS } from './theme'

// Shared building blocks for the zsh/passport theme: typed command headers,
// staggered reveal, count-up numbers, the tmux-style status bar, the
// page shell (dark theme only). Used by the home page and every
// "beyond" page so they all look and behave the same.

// Off-terminal pages (the old "Beyond Code" menu).
export const BEYOND = [
  ['/treks', 'treks', 'mountains'],
  ['/clicking', 'clicking', 'photography'],
  ['/reading', 'reading', 'books'],
  ['/watching', 'watching', 'films & shows'],
]

/* ───────────────────────── typing primitives ───────────────────────── */

export function useTyped(text, start, speed = 32) {
  const reduce = useReducedMotion()
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!start) return
    if (reduce) { setN(text.length); return }
    if (n >= text.length) return
    const t = setTimeout(() => setN((x) => x + 1), n === 0 ? 250 : speed + Math.random() * 30)
    return () => clearTimeout(t)
  }, [start, n, text.length, speed, reduce])
  return [text.slice(0, n), n >= text.length]
}

export function Caret() { return <span className="z-caret" aria-hidden /> }

const rise = {
  hidden: { opacity: 0, y: 14 },
  show: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.5, ease: [0.2, 0.8, 0.2, 1] } }),
}

export function R({ i = 0, as = 'div', className, children, ...rest }) {
  const M = motion[as]
  return <M className={className} variants={rise} custom={i} initial="hidden" animate="show" {...rest}>{children}</M>
}

// Section: "01 $ command ────" label types in, then the body builds up.
export function Section({ id, num, cmd, title, children, className = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-12% 0px' })
  const [typed, done] = useTyped(cmd, inView, 26)
  const [ready, setReady] = useState(false)
  useEffect(() => { if (done) { const t = setTimeout(() => setReady(true), 150); return () => clearTimeout(t) } }, [done])
  return (
    <section id={id} ref={ref} className={`z-section ${className}`}>
      <div className="z-label">
        <span className="z-accent">{num}</span>
        <span><span className="z-accent">$</span> {typed}{!ready && <Caret />}</span>
        <span className="z-rule" />
      </div>
      {ready && (
        <>
          {title && <R as="h2" className="z-h2">{title}</R>}
          {children}
        </>
      )}
    </section>
  )
}

export function Count({ to, suffix = '' }) {
  const reduce = useReducedMotion()
  const [v, setV] = useState(reduce ? to : 0)
  useEffect(() => {
    if (reduce) return
    let raf; const t0 = performance.now()
    const tick = (t) => { const k = Math.min(1, (t - t0) / 1200); setV(Math.round(to * (1 - Math.pow(1 - k, 3)))); if (k < 1) raf = requestAnimationFrame(tick) }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [to, reduce])
  return <>{v}{suffix}</>
}

/* ───────────────────────── status bar ───────────────────────── */

// `tabs` are in-page anchors ([id, label]) on the home page; on a beyond
// page they're routes. `current` is the active beyond route, if any.
// tmux-style keyboard navigation: number keys jump to the matching tab —
// sections on the home page, pages everywhere else.
function useTabKeys(tabs, current) {
  const navigate = useNavigate()
  useEffect(() => {
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return
      const el = e.target
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return
      if (!/^[0-9]$/.test(e.key)) return
      const n = Number(e.key)
      if (current) {
        const routes = ['/', ...BEYOND.map(([to]) => to)]
        if (routes[n]) navigate(routes[n])
      } else if (tabs[n]) {
        document.getElementById(tabs[n][0])?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [tabs, current, navigate])
}

export function StatusBar({ tabs = [], active, current }) {
  useTabKeys(tabs, current)
  const max = current ? BEYOND.length : tabs.length - 1
  return (
    <div className="z-bar">
      <div className="z-wrap z-bar-in">
        <Link to="/" className="z-session">[soumyadeep]</Link>
        <nav className="z-tabs">
          {current ? (
            <>
              <Link to="/">0:~</Link>
              {BEYOND.map(([to, label], i) => (
                <Link key={to} to={to} className={current === to ? 'on' : ''}>
                  {i + 1}:{label}{current === to && <span className="z-accent">*</span>}
                </Link>
              ))}
            </>
          ) : (
            tabs.map(([id, label], i) => (
              <a key={id} href={`#${id}`} className={active === id ? 'on' : ''}>
                {i}:{label}{active === id && <span className="z-accent">*</span>}
              </a>
            ))
          )}
        </nav>
        <span className="z-keys z-mono" title={`Press 0–${max} to jump`}><kbd>0</kbd>–<kbd>{max}</kbd></span>
        {!current && (
          <div className="z-beyond">
            <button className="z-beyond-btn" aria-haspopup="true">~/beyond ▾</button>
            <div className="z-beyond-menu" role="menu">
              {BEYOND.map(([to, label, hint]) => (
                <Link key={to} to={to} role="menuitem"><span className="z-accent">cd</span> {label}/<span className="z-muted">{hint}</span></Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

/* ───────────────────────── shell ───────────────────────── */

export function Footer({ note }) {
  const { personal } = useProfile()
  return (
    <footer className="z-foot">
      <div className="z-wrap">
        {note && <div className="z-mono z-muted z-foot-note"># {note}</div>}
        <div className="z-mono"><span className="z-accent">~/{personal.nickname.toLowerCase()}</span> <span className="z-muted">$</span> exit</div>
        <div className="z-mono z-muted z-tiny">[Process completed]</div>
        <div className="z-foot-row z-mono z-tiny z-muted">
          <span>© {new Date().getFullYear()} {personal.name}</span>
          <span>React · Three.js · Framer Motion</span>
        </div>
      </div>
    </footer>
  )
}

// Page frame: theme root + stylesheet + background scatter + status bar.
export function ZshShell({ children, tabs, active, current, scatter, extraCss = '', background, title }) {
  useEffect(() => {
    document.title = title ? `${title} · Soumyadeep Biswas` : 'Soumyadeep Biswas — Machine Learning Engineer'
  }, [title])
  return (
    <div className="z-root z-dark">
      <style>{ZSH_CSS + SCATTER_CSS + extraCss}</style>
      <TerminalScatter items={scatter} />
      {typeof background === 'function' ? background(true) : background}
      <StatusBar tabs={tabs} active={active} current={current} />
      {children}
    </div>
  )
}

// Hero block for a beyond page: typed `cd`, big title, tagline, aside.
export function PageHero({ cmd, title, tagline, aside, children }) {
  const { personal } = useProfile()
  const [typed, done] = useTyped(cmd, true, 55)
  return (
    <header className="z-hero z-sub-hero">
      <div className="z-grid-bg" aria-hidden />
      <div className="z-wrap">
        <div className="z-mono z-hero-cmd">
          <span className="z-accent">~/{personal.nickname.toLowerCase()}</span> <span className="z-muted">$</span> {typed}{!done && <Caret />}
        </div>
        {done && (
          <div className="z-sub-grid">
            <div>
              <R as="h1" className="z-sub-title">{title}</R>
              {tagline && <R i={1} as="p" className="z-body z-sub-tag">{tagline}</R>}
              {children}
            </div>
            {aside && <R i={2} className="z-sub-aside">{aside}</R>}
          </div>
        )}
      </div>
    </header>
  )
}
